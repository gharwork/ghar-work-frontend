import { useCallback, useRef, useState } from 'react'
import { useUi } from '@/Ui.jsx'

export function useAdminAction() {
  const { notify } = useUi()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const pending = useRef(false)

  const run = useCallback(
    async (task, successMessage) => {
      if (pending.current) return false
      pending.current = true
      setBusy(true)
      setError(null)
      try {
        const response = await task()
        notify(successMessage || response?.message)
        return true
      } catch (failure) {
        setError(failure)
        return false
      } finally {
        pending.current = false
        setBusy(false)
      }
    },
    [notify]
  )

  return { busy, error, run, clearError: () => setError(null) }
}
