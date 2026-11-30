import { deviceScope, loadMuvlk } from './chatProtocol.js'

const encoder = new TextEncoder()

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('gharwork-chat-device', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('credentials')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function credential(db, slot, value) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('credentials', value ? 'readwrite' : 'readonly')
    const store = tx.objectStore('credentials')
    const request = value ? store.put(value, slot) : store.get(slot)
    tx.oncomplete = () => resolve(request.result)
    tx.onabort = () => reject(tx.error || request.error)
  })
}

async function wrap(scope, password, creating) {
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const bytes = encoder.encode(password)
  try {
    const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: encoder.encode(JSON.stringify(scope)) }, key, bytes)
    return { deviceId: scope.deviceId, key, iv, ciphertext, creating }
  } finally { bytes.fill(0) }
}

async function unwrap(scope, record) {
  const bytes = new Uint8Array(await crypto.subtle.decrypt({
    name: 'AES-GCM', iv: record.iv, additionalData: encoder.encode(JSON.stringify(scope)),
  }, record.key, record.ciphertext))
  try { return new TextDecoder().decode(bytes) } finally { bytes.fill(0) }
}

export async function openChatDevice(config, previousPassword) {
  if (!globalThis.crypto?.subtle || !globalThis.indexedDB || !navigator.locks) throw new Error('chat_browser_storage')
  const { DeviceVault } = await loadMuvlk()
  const slot = JSON.stringify([location.origin, config.appId, config.accountId, config.participantId])
  // Serialize the device ID, credential and SDK vault creation across tabs.
  return navigator.locks.request('gw:chat-device:' + slot, async () => {
    const db = await openDatabase()
    let vault
    try {
      let record = await credential(db, slot)
      const scope = deviceScope(config, record?.deviceId)
      const password = record ? await unwrap(scope, record) : previousPassword ||
        Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('')
      try {
        vault = await DeviceVault.unlock(scope, password)
      } catch (error) {
        if (!record && !previousPassword && error.code === 'vault_unlock_failed') throw new Error('chat_legacy_passphrase')
        if (error.code !== 'vault_missing' || previousPassword || (record && !record.creating)) throw error
        // Commit the credential first so an interrupted first launch can resume.
        if (!record) {
          record = await wrap(scope, password, true)
          await credential(db, slot, record)
        }
        vault = await DeviceVault.create(scope, password)
      }
      if (!record || record.creating) {
        await credential(db, slot, record ? { ...record, creating: false } : await wrap(scope, password, false))
      }
      return vault
    } catch (error) {
      vault?.dispose()
      throw error
    } finally { db.close() }
  })
}
