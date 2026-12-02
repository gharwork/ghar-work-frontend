import { request } from './api.js'

let sdkPromise
export const loadMuvlk = () => sdkPromise ||= import(/* @vite-ignore */ `${import.meta.env.BASE_URL}vendor/muvlk/browser.js`).catch(error => { sdkPromise = undefined; throw error })
export const call = async (path, body, signal, historyToken) => (await request('/chat/' + path, {
  auth: true, method: body === undefined ? 'GET' : 'POST', body, signal, historyToken,
})).data
export async function chatBootstrap(signal, route) {
  let result, after
  const conversations = []
  do {
    result = await call('bootstrap/' + (after ? '?after=' + after : ''), undefined, signal)
    conversations.push(...result.conversations)
    after = result.next
  } while (after)
  conversations.sort((a, b) => (Date.parse(b.lastActivity) || 0) - (Date.parse(a.lastActivity) || 0))
  let requestedThread
  if (/^t[1-9]\d*$/.test(route) && !conversations.some(c => `t${c.threadId}` === route)) {
    try { requestedThread = await call(`threads/${route.slice(1)}/`, undefined, signal) }
    catch (error) { if (error.status !== 404) throw error }
  }
  return { ...result, conversations, requestedThread }
}
export function deviceScope(config, savedId) {
  const key = `gw:muvlk:device:${config.appId}:${config.accountId}`
  let deviceId = savedId || localStorage.getItem(key)
  if (!deviceId) {
    deviceId = crypto.randomUUID()
    localStorage.setItem(key, deviceId)
  }
  return { version: 1, appId: config.appId, accountId: config.accountId,
    participantId: config.participantId, deviceId, origin: location.origin }
}

// This is a GharWork payload inside documented SDK text, not a Muvlk endpoint.
export const encodeMessage = ({ text, reply, type, point, when, note }) => JSON.stringify({ kind: 'gharwork-text', version: 1, text, reply: reply || null,
  ...(type === 'location' && { type, point }),
  ...(type === 'schedule' && { type, when, note }) })
export function decodeMessage(text) {
  try {
    const value = JSON.parse(text)
    if (value.kind === 'gharwork-text' && value.version === 1 && typeof value.text === 'string' &&
      (value.reply === null || typeof value.reply === 'string')) {
      const result = { text: value.text, reply: value.reply }
      if (value.type === 'location') {
        result.type = 'location'
        if (Number.isFinite(value.point?.lat) && Math.abs(value.point.lat) <= 90 &&
            Number.isFinite(value.point?.lng) && Math.abs(value.point.lng) <= 180) result.point = { lat: value.point.lat, lng: value.point.lng }
      }
      if (value.type === 'schedule' && typeof value.when === 'string' && value.when.length <= 120 &&
          typeof value.note === 'string' && value.note.length <= 500) {
        Object.assign(result, { type: 'schedule', when: value.when, note: value.note })
      }
      return result
    }
  } catch { /* Plain SDK text remains readable. */ }
  return { text }
}
export const friendlyChatError = error => {
  const code = `${error?.code || ''} ${error?.message || ''}`
  if (/not_configured/.test(code)) return 'Messaging is not configured on this backend yet.'
  if (/message_size|history_size|chat_request_size/.test(code)) return 'This message is too long. Shorten it or remove the quoted reply, then send again.'
  if (/authority|chat_control_configuration|chat_http_5\d\d/.test(code) || error?.status === 503) return 'Messaging is temporarily unavailable. Please retry shortly.'
  if (/chat_origin|origin_mismatch/.test(code)) return 'Chat is unavailable on this website address.'
  if (/reenrollment|key_changed|vault_exists/.test(code)) return 'This device needs explicit recovery approval. Existing encryption keys have been preserved.'
  if (/vault_unlock_failed/.test(code)) return 'Unable to unlock your existing chats. Check your previous chat passphrase and try again.'
  if (/chat_browser_storage|storage_unavailable|QuotaExceeded|SecurityError|InvalidStateError/.test(code + ' ' + error?.name)) return 'Chat needs secure browser storage. Allow site storage and retry in an up-to-date browser.'
  if (/vault|OperationError/.test(code + ' ' + error?.name)) return 'This browser could not open its saved chat keys. Retry on the browser you used for this chat.'
  if (/chat_blocked/.test(code)) return 'This conversation is blocked.'
  if (/chat_http_401/.test(code) || error?.status === 401) return 'Your session expired. Sign in again to use chat.'
  if (/403|forbidden|not_active|inactive|not_found|chat_http_404/.test(code) || [403, 404].includes(error?.status)) return 'This account no longer has access to this conversation.'
  if (/media|transform|supported/.test(code)) return 'Encrypted calling is unavailable in this browser or its media permissions were declined.'
  if (/peer_unavailable|must enroll/.test(code)) return 'Waiting for the other person to sign in on their chat device. Your draft is still here.'
  if (/storage_capacity|session_capacity/.test(code)) return 'This conversation has reached its storage limit. Contact support before sending more messages.'
  if (/storage_http_429|chat_http_429|challenge_limit|outbox_capacity|queue_full/.test(code) || error?.status === 429) return 'Messages are syncing too quickly. Wait a moment and retry.'
  if (/storage_closed|connection_cancelled/.test(code)) return 'This conversation was closed. Open it again to send your message.'
  if (/storage_network|storage_http_5\d\d|storage_failed|storage_cancelled/.test(code)) return 'Encrypted messages could not sync. Please retry shortly.'
  if (/chat_session_missing|offline_send_denied|history_device|history_session|history_authorization_expired|grant_expired|not_authorized/.test(code)) return 'Your chat session needs to reconnect. Retry to reopen it.'
  if (/authorization_timeout/.test(code)) return 'Chat took too long to open. Retry to reconnect.'
  if (/signaling_|control_lost/.test(code)) return 'The live chat connection dropped. Retry to reconnect.'
  if (/chat_network|connection_failed/.test(code)) return 'Could not reach the chat service. Check your connection and retry.'
  return 'Chat could not complete this request. Please retry.'
}
