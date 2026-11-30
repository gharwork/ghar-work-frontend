import { useEffect, useRef, useState } from 'react'
import { call, friendlyChatError } from './chatProtocol.js'
import { openChatDevice } from './chatDevice.js'

const preparing = { vault: null, recovery: false, error: '', busy: true }

export function useChatDevice(userId) {
  const [state, setState] = useState(preparing)
  const [attempt, setAttempt] = useState(0)
  const submitted = useRef()
  const retry = password => {
    submitted.current = password
    setState(preparing)
    setAttempt(n => n + 1)
  }
  useEffect(() => {
    if (!userId) return
    const abort = new AbortController()
    const password = submitted.current
    submitted.current = undefined
    let vault
    async function prepare() {
      let config
      try { config = await call('device/', undefined, abort.signal) }
      catch (error) {
        // Older backends still enroll a device when its owner opens a conversation.
        if (error.status !== 404) throw error
        config = await call('bootstrap/', undefined, abort.signal)
      }
      if (abort.signal.aborted) return
      if (config.accountId !== 'gw_' + userId || config.participantId !== config.accountId) throw new Error('chat_forbidden')
      vault = await openChatDevice(config, password)
      if (abort.signal.aborted) { vault.dispose(); return }
      if (config.registerDevice) {
        const device = vault.identity.enrollment
        const proof = ['gharwork-inbox-v1', config.appId, device.participantId, device.deviceId,
          device.origin, device.authenticationPublicKey, device.encryptionPublicKey]
        const signature = await vault.identity.signProof(new TextEncoder().encode(JSON.stringify(proof)))
        await call('device/', { device, signature }, abort.signal)
      }
      if (abort.signal.aborted) return
      vault.onLock(() => {
        if (!abort.signal.aborted) setState({ ...preparing, busy: false, error: 'Chat keys were locked. Reopen chat to continue.' })
      })
      setState({ vault, recovery: false, error: '', busy: false })
    }
    prepare().catch(error => {
      vault?.dispose()
      if (abort.signal.aborted) return
      const legacy = error.message === 'chat_legacy_passphrase'
      setState({ vault: null, busy: false, recovery: legacy || Boolean(password && error.code === 'vault_unlock_failed'),
        error: legacy ? '' : friendlyChatError(error) })
    })
    return () => { abort.abort(); vault?.dispose() }
  }, [userId, attempt])
  return { ...state, retry }
}
