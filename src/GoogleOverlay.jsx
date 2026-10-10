import { useEffect, useRef } from 'react'
import { initGoogle } from './googleClient.js'

// Invisible, real "Sign in with Google" button stretched to cover its parent.
// The parent keeps its own styled button for looks; the real Google button sits
// transparently on top, so a click opens Google's account chooser and returns a
// Google ID token to `onCredential`. This keeps the existing design unchanged.
export default function GoogleOverlay({ onCredential }) {
  const ref = useRef(null)

  useEffect(() => {
    let cancelled = false
    initGoogle(onCredential).then((google) => {
      if (cancelled || !google || !ref.current) return
      ref.current.innerHTML = ''
      google.accounts.id.renderButton(ref.current, {
        type: 'standard',
        theme: 'filled_black',
        size: 'large',
        text: 'continue_with',
        shape: 'pill',
        width: 320,
      })
    })
    return () => {
      cancelled = true
    }
  }, [onCredential])

  return (
    <span className="gsi-overlay" aria-hidden="true">
      <span ref={ref} className="gsi-overlay-inner" />
    </span>
  )
}
