import { bindClientEvents } from './chatEvents.js'
import { call, decodeMessage, encodeMessage, friendlyChatError, loadMuvlk } from './chatProtocol.js'

export { chatBootstrap, deviceScope, friendlyChatError, loadMuvlk } from './chatProtocol.js'

export class GharworkChat {
  constructor(config, conversation, vault, update) {
    this.config = config; this.conversation = conversation; this.vault = vault; this.update = update
    this.messages = new Map(); this.transfers = new Map(); this.abort = new AbortController()
    this.closed = false; this.retryCount = 0; this.cursor = undefined; this.olderLoaded = false
    this.base = `bookings/${conversation.bookingId}/`
  }
  emit(value) { if (!this.closed) this.update(value) }
  publish() { this.emit({ messages: [...this.messages.values()].sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id)) }) }
  merge(message, extra = {}) {
    const old = this.messages.get(message.id) || {}
    this.messages.set(message.id, { ...old, ...message, ...extra })
    this.publish()
  }
  async initialize() {
    const sdk = await loadMuvlk()
    if (this.closed) return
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
      authorize: async (enrollment, signal) => {
        let authorization
        try { authorization = await call(this.base + 'authorize/', enrollment, signal) }
        catch (error) {
          if ([401, 403, 404, 409].includes(error.status)) this.conversation.canSend = false
          throw error
        }
        this.session = authorization.session
        this.refreshAt = authorization.grant.expiresAt - 30000
        return authorization
      },
      fetchSession: async (id, signal) => {
        const session = await call(this.base + `sessions/${encodeURIComponent(id)}/`, undefined, signal)
        this.session = session
        return session
      },
      storage: { mode: 'hybrid', vault: this.vault, conversationId: this.conversation.id, adapter,
        authorize: async (scope, enrollment, signal) => {
          const challenge = await call(this.base + 'history/challenge/', enrollment, signal)
          const signature = await this.vault.identity.signProof(new TextEncoder().encode(challenge.message))
          return call(this.base + 'history/authorize/', { scope, enrollment, challenge: challenge.challenge, signature }, signal)
        },
      },
    })
    bindClientEvents(this, this.client)
    this.unlisten = this.vault.onLock(() => this.close())
    this.timer = setInterval(() => this.maintain(), 12000)
    this.online = () => this.reconnect().then(() => this.synchronize()).catch(e => this.error(e))
    window.addEventListener('online', this.online)
    if (this.conversation.canSend) await this.reconnect()
    await this.synchronize()
    this.emit({ ready: true })
  }
  async storage(action, body, access, signal, sdk) {
    if (this.closed) throw new sdk.SdkError('storage_closed', 'History is closed.')
    try { return await call(this.base + 'history/' + action + '/', body, signal, access.token) }
    catch (error) {
      throw new sdk.SdkError(error.status ? `storage_http_${error.status}` : 'storage_network', 'Encrypted history request failed.')
    }
  }
  error(error) {
    if (this.closed || error?.code === 'vault_locked' || error?.code === 'connection_cancelled') return
    if (import.meta.env.DEV) console.warn('GharWork chat diagnostic:', error?.code || error?.name, error?.message)
    if ([401, 403, 404].includes(error?.status) || /storage_http_(401|403|404)/.test(error?.code || '')) {
      this.conversation.canSend = false
      this.client?.disconnect()
      this.emit({ ready: false, connected: false })
    }
    this.emit({ error: friendlyChatError(error) })
  }
  async reconnect() {
    if (this.closed || this.busy || !this.conversation.canSend) return
    clearTimeout(this.retry)
    this.busy = true
    try {
      await this.client.reconnect()
      this.refreshed = Date.now()
      this.emit({ error: '', ready: true })
    } catch (error) {
      if ([401, 403, 404].includes(error.status)) this.conversation.canSend = false
      if (!this.closed && this.conversation.canSend && this.retryCount < 3) {
        this.retry = setTimeout(() => this.reconnect().then(() => this.synchronize()).catch(e => this.error(e)), 1000 * 2 ** this.retryCount++)
      }
      throw error
    } finally { this.busy = false }
  }
  async maintain() {
    if (this.closed || this.busy || this.maintenance) return
    this.maintenance = true
    try {
      // Grant replacement closes channels by SDK contract; live messages are never resent.
      if (this.conversation.canSend && Date.now() >= this.refreshAt) await this.reconnect()
      if (this.conversation.canSend && this.session) await call(this.base + `sessions/${this.session.sessionId}/`, undefined, this.abort.signal)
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
    const peers = (connected ? this.client.participants : this.session?.devices || []).filter(p => p.participantId === this.conversation.peerParticipantId)
    return peers.find(p => !connected || this.client.connectedPeerIds.includes(p.peerId))?.peerId
  }
  async send(payload) {
    if (!this.conversation.canSend) throw new Error('chat_booking_not_active')
    const peer = this.peer()
    if (!peer) throw new Error('The other device must enroll before sending.')
    const text = encodeMessage(payload)
    if (this.client.connectedPeerIds.includes(peer)) {
      const receipt = this.client.sendText(peer, text)
      this.merge({ ...payload, id: receipt.id, createdAt: Date.now(), from: 'me', delivery: 'queued', persistence: 'pending' })
      receipt.completion.then(value => this.merge({ id: receipt.id, delivery: value.status }))
      receipt.persistence?.then(value => this.merge({ id: receipt.id, persistence: value.status }))
    } else {
      const receipt = await this.client.history.saveOfflineText(this.session.sessionId, peer, text)
      this.merge({ ...payload, id: receipt.id, createdAt: Date.now(), from: 'me', delivery: 'stored', persistence: receipt.status })
      if (receipt.status === 'failed' && !receipt.localSaved) throw new Error('Offline message storage failed.')
    }
  }
  typing(active) { const peer = this.peer(true); if (peer) this.client.interactions.typing(peer, active) }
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
    this.closed = true; this.abort.abort(); clearInterval(this.timer); clearTimeout(this.retry)
    window.removeEventListener('online', this.online); this.unlisten?.(); this.client?.destroy()
    this.messages.clear(); this.transfers.clear()
  }
}
