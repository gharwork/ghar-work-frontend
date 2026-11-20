import { decodeMessage } from './chatProtocol.js'

export function bindClientEvents(chat, client) {
  client.on('status', status => {
    chat.emit({ status, connected: client.connectedPeerIds.length > 0 })
    if (['connected', 'joined'].includes(status)) chat.retryCount = 0
    if (status === 'disconnected' && chat.conversation.canSend && !chat.busy && chat.retryCount < 3) {
      clearTimeout(chat.retry)
      chat.retry = setTimeout(() => chat.reconnect().catch(e => chat.error(e)), 1000 * 2 ** chat.retryCount++)
    }
  })
  client.on('participant', () => {
    chat.emit({ connected: client.connectedPeerIds.length > 0 })
    chat.synchronize().catch(e => chat.error(e))
  })
  client.on('message', value => {
    chat.merge({ ...decodeMessage(value.text), id: value.id, from: 'them', createdAt: value.createdAt, senderPeerId: value.sender.peerId, live: true })
  })
  client.on('delivery', event => chat.merge({ id: event.id, delivery: event.status }))
  client.on('persistence', event => chat.merge({ id: event.id, persistence: event.status }))
  client.on('chat', event => {
    if (event.action === 'typing') {
      clearTimeout(chat.typingTimer)
      chat.emit({ typing: event.active })
      if (event.active) chat.typingTimer = setTimeout(() => chat.emit({ typing: false }), 5000)
    }
    if (event.action === 'read' && chat.messages.has(event.id)) chat.merge({ id: event.id, delivery: 'read' })
  })
  client.on('attachment', event => {
    const previous = chat.transfers.get(event.id)
    chat.transfers.set(event.id, { ...previous, ...event })
    chat.emit({ transfers: [...chat.transfers.values()] })
  })
  client.on('media', event => chat.emit({ media: event }))
  client.on('error', error => chat.error(error))
}
