import { request } from './api.js'

let sdkPromise
export const loadMuvlk = () => sdkPromise ||= import(/* @vite-ignore */ `${import.meta.env.BASE_URL}vendor/muvlk/browser.js`)
export const call = async (path, body, signal, historyToken) => (await request('/chat/' + path, {
  auth: true, method: body === undefined ? 'GET' : 'POST', body, signal, historyToken,
})).data
export async function chatBootstrap(signal) {
  let result, after
  const conversations = []
  do {
    result = await call('bootstrap/' + (after ? '?after=' + after : ''), undefined, signal)
    conversations.push(...result.conversations)
    after = result.next
  } while (after)
  return { ...result, conversations }
}
export function deviceScope(config) {
  const key = `gw:muvlk:device:${config.appId}:${config.accountId}`
  let deviceId = localStorage.getItem(key)
  if (!deviceId) {
    deviceId = crypto.randomUUID()
    localStorage.setItem(key, deviceId)
  }
  return { version: 1, appId: config.appId, accountId: config.accountId,
    participantId: config.participantId, deviceId, origin: location.origin }
}

// This is a GharWork payload inside documented SDK text, not a Muvlk endpoint.
export const encodeMessage = ({ text, reply }) => JSON.stringify({ kind: 'gharwork-text', version: 1, text, reply: reply || null })
export function decodeMessage(text) {
  try {
    const value = JSON.parse(text)
    if (value.kind === 'gharwork-text' && value.version === 1 && typeof value.text === 'string' &&
      (value.reply === null || typeof value.reply === 'string')) return { text: value.text, reply: value.reply }
  } catch { /* Plain SDK text remains readable. */ }
  return { text }
}
export const friendlyChatError = error => {
  const code = error?.message || error?.code || ''
  if (/not_configured/.test(code)) return 'Messaging is not configured on this backend yet.'
  if (/authority/.test(code) || error?.status === 503) return 'Messaging is temporarily unavailable. Your messages and keys are safe; please retry shortly.'
  if (/reenrollment|key_changed|vault_exists/.test(code)) return 'This device needs explicit recovery approval. Existing encryption keys have been preserved.'
  if (/vault|password/.test(code)) return 'Unable to unlock this device. Check the passphrase; encryption keys were not replaced.'
  if (/403|forbidden|not_active|inactive|not_found/.test(code) || [403, 404].includes(error?.status)) return 'This account no longer has access to this conversation.'
  if (/media|transform|supported/.test(code)) return 'Encrypted calling is unavailable in this browser or its media permissions were declined.'
  return 'Communication could not complete. Check your connection and retry. Delivery and storage are shown separately.'
}
