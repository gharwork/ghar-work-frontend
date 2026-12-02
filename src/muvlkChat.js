import { bindClientEvents } from './chatEvents.js'
import { call, decodeMessage, encodeMessage, friendlyChatError, loadMuvlk } from './chatProtocol.js'

export { chatBootstrap, deviceScope, friendlyChatError, loadMuvlk } from './chatProtocol.js'

const liveConnectionErrors = new Set([
  'connection_failed', 'connection_cancelled', 'authorization_timeout',
  'signaling_error', 'signaling_rejected', 'control_lost',
])
const denied = error => [401, 403, 404].includes(error?.status) ||
  /^(chat_http_(401|403|404)|chat_(blocked|forbidden|not_found|identity|origin|member_inactive|booking_not_active|device_not_approved|device_reenrollment_required)|storage_http_(401|403|404))$/.test(error?.code)
const apiCode = error => /^chat_[a-z0-9_]+$/.test(error?.message) ? error.message :
  error?.status ? `chat_http_${error.status}` : 'chat_network'

export class GharworkChat {
  constructor(config, conversation, vault, update) {
    this.config = config; this.conversation = conversation; this.vault = vault; this.update = update
    this.messages = new Map(); this.transfers = new Map(); this.abort = new AbortController()
    this.closed = false; this.retryCount = 0; this.cursor = undefined; this.olderLoaded = false
    this.base = `${conversation.path || `bookings/${conversation.bookingId}`}/`
  }
  emit(value) { if (!this.closed) this.update(value) }
  setConversation(conversation) {
    const previouslyAllowed = this.conversation.canSend
    this.conversation = { ...conversation }
    if (!conversation.canSend) {
      clearTimeout(this.retry)
      this.client?.disconnect()
      this.emit({ connected: false, canSend: false, status: 'read-only', typing: false })
    } else {
      this.emit({ canSend: true })
      if (!previouslyAllowed && this.client) this.reconnect().then(() => this.synchronize()).catch(e => this.error(e))
    }
  }
  publish() { this.emit({ messages: [...this.messages.values()].sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id)) }) }
  merge(message, extra = {}) {
    const old = this.messages.get(message.id) || {}
    const next = { ...old, ...message, ...extra }
    const ranks = { queued: 0, sent: 1, delivered: 2, read: 3 }
    if ((ranks[next.delivery] !== undefined && ranks[old.delivery] > ranks[next.delivery]) ||
      (next.delivery === 'failed' && ranks[old.delivery] >= 2)) next.delivery = old.delivery
    this.messages.set(message.id, next)
    this.publish()
  }
  async initialize() {
    const sdk = await loadMuvlk()
    if (this.closed) return
    // Muvlk preserves SDK error codes when it wraps connection callbacks.
    const authorized = async (path, body, signal) => {
      try { return await call(this.base + path, body, signal) }
      catch (error) { throw new sdk.SdkError(apiCode(error), 'Chat authorization request failed.') }
    }
    this.authorize = () => authorized('authorize/', this.vault.identity.enrollment, this.abort.signal)
    const adapter = {
      version: 2,
      save: (scope, envelopes, access, signal) => this.storage('save', { scope, envelopes }, access, signal, sdk),
      list: (scope, query, access, signal) => this.storage('list', { scope, query }, access, signal, sdk),
      delete: (scope, access, signal) => this.storage('delete', { scope }, access, signal, sdk),
      close: async () => {},
    }
    this.client = new sdk.MuvlkClient({ enabled: true, appId: this.config.appId,
      signalingUrl: this.config.signalingUrl, identity: this.vault.identity, pins: this.vault.pins,
      iceServers: this.config.iceServers, iceTransportPolicy: this.config.iceTransportPolicy,
      authorize: async () => this.connectionAuthorization,
      fetchSession: async (id, signal) => {
        const session = await authorized(`sessions/${encodeURIComponent(id)}/`, undefined, signal)
        this.session = session
        this.emit({ peerEnrolled: Boolean(this.peer()) })
        return session
      },
      storage: { mode: 'hybrid', vault: this.vault, conversationId: this.conversation.id, adapter,
        authorize: async (scope, enrollment, signal) => {
          const challenge = await authorized('history/challenge/', enrollment, signal)
          const signature = await this.vault.identity.signProof(new TextEncoder().encode(challenge.message))
          return authorized('history/authorize/', { scope, enrollment, challenge: challenge.challenge, signature }, signal)
        },
      },
    })
    bindClientEvents(this, this.client)
    this.unlisten = this.vault.onLock(() => this.close())
    this.timer = setInterval(() => this.maintain(), 12000)
    this.online = () => this.reconnect().then(() => this.synchronize()).catch(e => this.error(e))
    window.addEventListener('online', this.online)
    this.emit({ canSend: this.conversation.canSend })
    if (this.conversation.canSend) await this.reconnect()
    await this.synchronize()
    this.emit({ ready: true })
  }
  async storage(action, body, access, signal, sdk) {
    if (this.closed) throw new sdk.SdkError('storage_closed', 'History is closed.')
    try { return await call(this.base + 'history/' + action + '/', body, signal, access.token) }
    catch (error) {
      const code = apiCode(error)
      throw new sdk.SdkError(code === 'chat_network' ? 'storage_network' :
        (code.startsWith('chat_http_') || error.status >= 500) ? `storage_http_${error.status}` : code, 'Encrypted history request failed.')
    }
  }
  canUseStoredText(error) {
    return liveConnectionErrors.has(error?.code) && this.conversation.canSend && this.session?.expiresAt > Date.now()
  }
  error(error) {
    if (this.closed || error?.code === 'vault_locked' || error?.code === 'connection_cancelled') return
    if (import.meta.env.DEV) console.warn('GharWork chat diagnostic:', error?.code || error?.name, error?.message)
    if (this.canUseStoredText(error)) return
    if (denied(error)) {
      this.conversation.canSend = false
      this.client?.disconnect()
      this.emit({ ready: false, connected: false, canSend: false })
    }
    this.emit({ error: friendlyChatError(error) })
  }
  async reconnect() {
    if (this.closed || !this.conversation.canSend) return
    if (this.connecting) return this.connecting
    this.connecting = this.connect()
    try { return await this.connecting } finally { this.connecting = null }
  }
  async connect() {
    clearTimeout(this.retry)
    this.busy = true
    try {
      // Fetch the backend grant before the SDK starts its signaling deadline.
      const authorization = await this.authorize()
      if (this.closed || !this.conversation.canSend) return
      this.session = authorization.session
      this.refreshAt = authorization.grant.expiresAt - 30000
      this.emit({ peerEnrolled: Boolean(this.peer()) })
      this.connectionAuthorization = authorization
      await this.client.reconnect()
      this.emit({ error: '', ready: true })
    } catch (error) {
      if (denied(error)) { this.conversation.canSend = false; this.emit({ ready: false, canSend: false }) }
      if (!this.closed && this.conversation.canSend && this.retryCount < 3) {
        this.retry = setTimeout(() => this.reconnect().then(() => this.synchronize()).catch(e => this.error(e)), 1000 * 2 ** this.retryCount++)
      }
      if (!this.closed && this.canUseStoredText(error)) {
        this.emit({ error: '', ready: true, connected: false })
        return
      }
      throw error
    } finally {
      this.connectionAuthorization = undefined
      this.busy = false
    }
  }
  async maintain() {
    if (this.closed || this.busy || this.maintenance) return
    this.maintenance = true
    try {
      // Grant replacement closes channels by SDK contract; live messages are never resent.
      if (this.conversation.canSend && Date.now() >= this.refreshAt) await this.reconnect()
      if (this.conversation.canSend && this.session) {
        try {
          const registry = this.base + `sessions/${this.session.sessionId}/`
          this.session = this.config.registerDevice && !this.peer()
            ? await call(registry + 'peer/', {}, this.abort.signal)
            : await call(registry, undefined, this.abort.signal)
          this.emit({ peerEnrolled: Boolean(this.peer()) })
        }
        catch (error) {
          // An authority restart expires transport, not the booking or its stored history.
          if (error.status === 404 && /chat_session_missing/.test(`${error.code} ${error.message}`)) await this.reconnect()
          else throw error
        }
      }
      await this.synchronize()
    } catch (error) { this.error(error) }
    finally { this.maintenance = false }
  }
  async synchronize(older = false) {
    if (this.closed || this.syncing || (this.conversation.canSend && !this.session)) return
    this.syncing = true
    try {
      if (!older) {
        // connect() starts its own SDK sync. Coordinate with that supported busy error.
        let sync
        for (let attempt = 0; ; attempt++) {
          try { sync = await this.client.history.sync(); break }
          catch (error) {
            if (error.code !== 'sync_unavailable' || attempt >= 49 || this.closed) throw error
            await new Promise(resolve => setTimeout(resolve, 100))
          }
        }
        this.emit({ pending: sync.pending })
      }
      const page = await this.client.history.load({ limit: 50, localOnly: true, ...(older && this.cursor ? { cursor: this.cursor } : {}) })
      for (const value of page.messages) {
        const old = this.messages.get(value.id)
        this.messages.set(value.id, { ...decodeMessage(value.text), id: value.id,
          from: value.copy === 'sender' ? 'me' : 'them', createdAt: value.createdAt,
          ...old, persistence: value.persistence })
      }
      if (older || !this.olderLoaded) this.cursor = page.cursor
      if (older) this.olderLoaded = true
      this.publish()
      this.emit({ more: Boolean(this.cursor), ...(page.failures.length ? { error: 'Some stored messages could not be decrypted on this device.' } : {}) })
    } finally { this.syncing = false }
  }
  peer(connected = false) {
    const peers = ((connected ? this.client?.participants : this.session?.devices) || []).filter(p => p.participantId === this.conversation.peerParticipantId)
    return peers.find(p => !connected || this.client.connectedPeerIds.includes(p.peerId))?.peerId
  }
  async send(payload) {
    if (this.closed) throw new Error('storage_closed')
    if (!this.conversation.canSend) throw new Error('chat_booking_not_active')
    const text = encodeMessage(payload)
    const connectedPeer = this.peer(true)
    let receipt
    if (connectedPeer) {
      try { receipt = this.client.sendText(connectedPeer, text) }
      catch (error) { if (!['not_authorized', 'unknown_device', 'peer_unavailable'].includes(error.code)) throw error }
    }
    if (receipt) {
      this.merge({ ...payload, id: receipt.id, createdAt: Date.now(), from: 'me', delivery: 'queued', persistence: 'pending' })
      receipt.completion.then(value => this.merge({ id: receipt.id, delivery: value.status })).catch(error => this.error(error))
      receipt.persistence?.then(value => this.merge({ id: receipt.id, persistence: value.status })).catch(error => this.error(error))
      return
    }
    if (this.session?.expiresAt <= Date.now() + 15000) await this.reconnect()
    const save = () => {
      if (this.closed) throw new Error('storage_closed')
      if (!this.conversation.canSend) throw new Error('chat_booking_not_active')
      const peer = this.peer()
      if (!peer) throw new Error('The other device must enroll before sending.')
      return this.client.history.saveOfflineText(this.session.sessionId, peer, text)
    }
    let stored
    try { stored = await save() }
    catch (error) {
      if (!['offline_send_denied', 'history_device', 'history_session'].includes(error.code)) throw error
      await this.reconnect()
      stored = await save()
    }
    if (stored.status === 'failed' && !stored.localSaved) {
      this.messages.delete(stored.id)
      this.publish()
      throw new Error(stored.reason || 'storage_failed')
    }
    this.merge({ ...payload, id: stored.id, createdAt: Date.now(), from: 'me', delivery: 'stored', persistence: stored.status })
  }
  typing(active) {
    const peer = this.peer(true)
    if (!peer) return
    try { this.client.interactions.typing(peer, active) } catch { /* Typing is best-effort during reconnection. */ }
  }
  read(id) {
    const message = this.messages.get(id)
    if (message?.live && !message.read && this.client.connectedPeerIds.includes(message.senderPeerId)) {
      try { this.client.interactions.read(message.senderPeerId, id); message.read = true } catch { /* Session-scoped SDK references may have expired. */ }
    }
  }
  async attach(file) {
    const peer = this.peer(true)
    if (!peer) throw new Error('Connect both devices before transferring files.')
    const transfer = await this.client.attachments.send(peer, file)
    const previous = this.transfers.get(transfer.id)
    this.transfers.set(transfer.id, { id: transfer.id, name: file.name, size: file.size, state: 'offered', transferred: 0, ...previous, outgoing: true })
    this.emit({ transfers: [...this.transfers.values()] })
    return transfer
  }
  async startCall(video) {
    const peer = this.peer(true)
    if (!peer) throw new Error('Connect both devices before calling.')
    return this.client.media.call(peer, { video })
  }
  close() {
    if (this.closed) return
    this.closed = true; this.abort.abort(); clearInterval(this.timer); clearTimeout(this.retry); clearTimeout(this.typingTimer)
    window.removeEventListener('online', this.online); this.unlisten?.(); this.client?.destroy()
    this.messages.clear(); this.transfers.clear()
  }
}
