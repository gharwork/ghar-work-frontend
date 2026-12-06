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
const textRefreshErrors = new Set(['offline_send_denied', 'history_device', 'history_session', 'history_authorization_expired'])
const temporarySendFailure = error => /^(chat_network|chat_authority_unavailable|chat_http_5\d\d|storage_network|storage_cancelled)$/.test(error?.code || error?.message)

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
      if (previouslyAllowed) {
        this.historyAccess = null
        this.textSession = null
      }
      this.client?.disconnect()
      this.emit({ connected: false, canSend: false, status: 'read-only', typing: false })
    } else {
      this.emit({ canSend: true })
      if (!previouslyAllowed && this.client) this.reconnect().then(() => this.synchronize()).catch(e => this.error(e))
    }
  }
  saving = new Map()
  publish() { this.emit({ messages: [...this.messages.values()].sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id)) }) }
  merge(message, extra = {}) {
    if (this.closed) return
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
    this.requestHistoryAccess = async (scope, enrollment) => {
      const signal = this.abort.signal
      const challenge = await authorized('history/challenge/', enrollment, signal)
      const signature = await this.vault.identity.signProof(new TextEncoder().encode(challenge.message))
      return authorized('history/authorize/', { scope, enrollment, challenge: challenge.challenge, signature }, signal)
    }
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
        this.rememberSession(session)
        return session
      },
      storage: { mode: 'hybrid', vault: this.vault, conversationId: this.conversation.id, adapter,
        authorize: (scope, enrollment) => this.historyAuthorization(scope, enrollment),
      },
    })
    bindClientEvents(this, this.client)
    this.unlisten = this.vault.onLock(() => this.close())
    this.timer = setInterval(() => this.maintain(), 12000)
    this.historyTimer = setInterval(() => {
      if (!document.hidden) this.refreshHistory()
    }, 4000)
    this.online = () => {
      this.refreshHistory()
      this.reconnect().catch(e => this.error(e))
    }
    window.addEventListener('online', this.online)
    this.emit({ canSend: this.conversation.canSend })
    if (this.conversation.canSend) this.reconnect().catch(e => this.error(e))
    await this.refreshHistory()
  }
  historyAuthorization(scope, enrollment) {
    const cached = this.historyAccess
    if (cached && (!cached.value || cached.reuseUntil > Date.now())) return cached.promise
    const entry = {}
    this.historyAccess = entry
    entry.promise = this.requestHistoryAccess(scope, enrollment).then(value => {
      entry.value = value
      entry.reuseUntil = Math.min(Date.now() + 25000, value.expiresAt - 10000)
      return value
    }).catch(error => {
      if (this.historyAccess === entry) this.historyAccess = null
      throw error
    })
    return entry.promise
  }
  rememberSession(session) {
    const before = this.session
    if (session.sessionId !== before?.sessionId ||
      session.devices.length !== before?.devices.length ||
      session.devices.some(device => !before.devices.some(previous => previous.peerId === device.peerId))) {
      this.historyAccess = null
    }
    this.session = session
    this.textSession = session
    this.emit({ ready: true, peerEnrolled: Boolean(this.peer()) })
  }
  async refreshHistory() {
    try {
      await this.synchronize()
      if (!this.closed && this.conversation.canSend && this.peer()) {
        const queued = [...this.messages.values()].find(message => message.retryAt <= Date.now())
        if (queued) this.retryMessage(queued.id)
      }
    }
    catch (error) {
      // An unopened conversation enrolls when its first grant is issued.
      if (this.conversation.canSend && !this.session && error.code === 'chat_device_not_approved') return
      this.error(error)
    }
  }
  async storage(action, body, access, signal, sdk) {
    if (this.closed) throw new sdk.SdkError('storage_closed', 'History is closed.')
    try { return await call(this.base + 'history/' + action + '/', body, signal, access.token) }
    catch (error) {
      const code = apiCode(error)
      if (code === 'chat_history_access' && this.historyAccess?.value?.token === access.token) this.historyAccess = null
      throw new sdk.SdkError(code === 'chat_network' ? 'storage_network' :
        (code.startsWith('chat_http_') || error.status >= 500) ? `storage_http_${error.status}` : code, 'Encrypted history request failed.')
    }
  }
  canUseStoredText(error) {
    return liveConnectionErrors.has(error?.code) && this.conversation.canSend && Boolean(this.textSession)
  }
  error(error) {
    if (this.closed || error?.code === 'vault_locked' || error?.code === 'connection_cancelled') return
    if (import.meta.env.DEV) console.warn('GharWork chat diagnostic:', error?.code || error?.name, error?.message)
    if (this.canUseStoredText(error)) return
    if (denied(error)) {
      this.conversation.canSend = false
      this.historyAccess = null
      this.textSession = null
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
      const authorization = await this.prepareSession()
      if (this.closed || !this.conversation.canSend) return
      this.refreshAt = authorization.grant.expiresAt - 30000
      this.connectionAuthorization = authorization
      this.refreshHistory()
      await this.client.reconnect()
      this.emit({ error: '', ready: true })
    } catch (error) {
      if (denied(error)) { this.conversation.canSend = false; this.emit({ ready: false, canSend: false }) }
      if (!this.closed && this.conversation.canSend && this.retryCount < 3) {
        this.retry = setTimeout(() => this.reconnect().catch(e => this.error(e)), 1000 * 2 ** this.retryCount++)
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
  prepareSession() {
    if (!this.preparingSession) {
      this.preparingSession = this.authorize().then(authorization => {
        if (!this.closed && this.conversation.canSend) this.rememberSession(authorization.session)
        return authorization
      }).finally(() => { this.preparingSession = null })
    }
    return this.preparingSession
  }
  async maintain() {
    if (this.closed || this.busy || this.maintenance) return
    this.maintenance = true
    try {
      // Grant replacement closes channels by SDK contract; live messages are never resent.
      if (this.conversation.canSend && Date.now() >= this.refreshAt) await this.reconnect()
      if (this.conversation.canSend && this.session && !this.peer()) {
        try {
          const registry = this.base + `sessions/${this.session.sessionId}/`
          const session = this.config.registerDevice
            ? await call(registry + 'peer/', {}, this.abort.signal)
            : await call(registry, undefined, this.abort.signal)
          if (!this.closed && this.conversation.canSend) this.rememberSession(session)
        }
        catch (error) {
          // An authority restart expires transport, not the booking or its stored history.
          if (error.status === 404 && /chat_session_missing/.test(`${error.code} ${error.message}`)) await this.reconnect()
          else throw error
        }
      }
    } catch (error) { this.error(error) }
    finally { this.maintenance = false }
  }
  async synchronize(older = false) {
    if (this.closed || this.syncing) return
    this.syncing = true
    try {
      if (!older) {
        try { await this.client.history.sync() }
        catch (error) {
          if (error.code === 'sync_unavailable') return
          if (!textRefreshErrors.has(error.code) || this.closed) throw error
          this.historyAccess = null
          await this.client.history.sync()
        }
        const access = this.historyAccess?.value
        if (access) {
          const active = access.sessions.find(session => session.sessionId === access.activeSessionId)
          if (this.conversation.canSend) {
            this.textSession = access.canSend && active ? active : null
          }
          this.emit({ ready: true, peerEnrolled: Boolean(this.peer()), error: '' })
        }
      }
      const page = await this.client.history.load({ limit: 50, localOnly: true, ...(!older && { cachedAuthorization: true }),
        ...(older && this.cursor ? { cursor: this.cursor } : {}) })
      for (const value of page.messages) {
        const old = this.messages.get(value.id)
        // The local copy of a message still being saved is already shown as its pending bubble.
        if (!old && value.copy === 'sender' && this.saving.get(value.text)) continue
        this.messages.set(value.id, { ...decodeMessage(value.text), id: value.id,
          from: value.copy === 'sender' ? 'me' : 'them', createdAt: value.createdAt,
          ...old, persistence: value.persistence })
      }
      if (older || !this.olderLoaded) this.cursor = page.cursor
      if (older) this.olderLoaded = true
      this.publish()
      this.emit({ historyLoaded: true, more: Boolean(this.cursor), ...(page.failures.length ? { error: 'Some messages could not be opened on this device.' } : {}) })
    } finally { this.syncing = false }
  }
  peer(connected = false) {
    const peers = ((connected ? this.client?.participants : this.textSession?.devices) || []).filter(p => p.participantId === this.conversation.peerParticipantId)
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
    if (!this.peer()) throw new Error('The other device must enroll before sending.')
    const id = 'pending-' + crypto.randomUUID()
    const createdAt = Date.now()
    this.merge({ ...payload, id, createdAt, from: 'me', delivery: 'queued', persistence: 'pending' })
    this.queueStored(payload, id, createdAt, 0)
  }
  queueStored(payload, id, createdAt, attempts) {
    this.sendStored(payload, id, createdAt).catch(error => {
      if (this.closed) return
      this.merge({ id, delivery: 'failed', persistence: 'failed', retryPayload: payload, attempts,
        retryAt: attempts < 3 && temporarySendFailure(error) ? Date.now() + 4000 * 2 ** attempts : undefined })
    })
  }
  retryMessage(id) {
    const message = this.messages.get(id)
    if (this.closed || !this.conversation.canSend || !message || message.persistence !== 'failed') return
    if (!message.retryPayload) { this.refreshHistory(); return }
    if (!this.peer()) return
    this.merge({ id, delivery: 'queued', persistence: 'pending', retryAt: undefined })
    this.queueStored(message.retryPayload, id, message.createdAt, message.attempts + 1)
  }
  async sendStored(payload, id, createdAt) {
    const text = encodeMessage(payload)
    this.saving.set(text, (this.saving.get(text) || 0) + 1)
    try { await this.saveStored(payload, id, createdAt, text) }
    finally {
      const left = this.saving.get(text) - 1
      if (left > 0) this.saving.set(text, left)
      else this.saving.delete(text)
    }
  }
  async saveStored(payload, id, createdAt, text) {
    const save = () => {
      if (this.closed) throw new Error('storage_closed')
      if (!this.conversation.canSend) throw new Error('chat_booking_not_active')
      const peer = this.peer()
      if (!peer) throw new Error('The other device must enroll before sending.')
      return this.client.history.saveOfflineText(this.textSession.sessionId, peer, text)
    }
    let stored
    try { stored = await save() }
    catch (error) {
      if (!textRefreshErrors.has(error.code)) throw error
      this.historyAccess = null
      await this.prepareSession()
      stored = await save()
    }
    if (stored.status === 'failed' && !stored.localSaved) {
      this.messages.delete(stored.id)
      throw new Error(stored.reason || 'storage_failed')
    }
    if (this.closed) return
    this.messages.delete(id)
    this.merge({ ...payload, id: stored.id, createdAt, from: 'me', delivery: 'stored', persistence: stored.status })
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
    this.closed = true; this.abort.abort(); clearInterval(this.timer); clearInterval(this.historyTimer); clearTimeout(this.retry); clearTimeout(this.typingTimer)
    this.historyAccess = null; this.connectionAuthorization = undefined
    window.removeEventListener('online', this.online); this.unlisten?.(); this.client?.destroy()
    this.messages.clear(); this.transfers.clear()
  }
}
