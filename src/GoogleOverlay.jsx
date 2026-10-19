import { useEffect, useRef, useState } from 'react'
import { initGoogle } from './googleClient.js'
import { useCopy } from './Ui.jsx'
import Icon from './Icons.jsx'

export default function GoogleOverlay({ onCredential }) {
  const ref = useRef(null)
  const [status, setStatus] = useState('loading')
  const copy = useCopy()
  useEffect(() => {
    let cancelled = false
    const timeout = setTimeout(() => {
      if (!cancelled) setStatus('error')
    }, 12000)
    initGoogle(onCredential)
      .then((google) => {
        if (cancelled) return
        clearTimeout(timeout)
        if (!google || !ref.current) {
          setStatus('error')
          return
        }
        ref.current.replaceChildren()
        google.accounts.id.renderButton(ref.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          width: Math.min(360, ref.current.clientWidth || 280),
        })
        setStatus('ready')
      })
      .catch(() => {
        if (!cancelled) {
          clearTimeout(timeout)
          setStatus('error')
        }
      })
    return () => {
      cancelled = true
      clearTimeout(timeout)
    }
  }, [onCredential])
  return (
    <div className="gw-google-signin">
      <div
        ref={ref}
        className={
          status === 'ready' ? 'gw-google-mount' : 'gw-google-mount pending'
        }
      />
      {status === 'loading' && (
        <div className="gw-google-loading" role="status">
          <span className="gw-spinner" />
          {copy('Loading Google sign-in...', 'گوگل سائن ان لوڈ ہو رہا ہے...')}
        </div>
      )}
      {status === 'error' && (
        <div className="gw-google-error" role="status">
          <Icon name="info" size={17} />
          <span>
            {copy(
              'Google sign-in is unavailable. Check your connection or explore as a guest.',
              'گوگل سائن ان دستیاب نہیں۔ کنکشن چیک کریں یا مہمان کے طور پر دیکھیں۔'
            )}
          </span>
        </div>
      )}
    </div>
  )
}
