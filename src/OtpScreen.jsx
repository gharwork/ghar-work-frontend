import { useEffect, useRef, useState } from 'react'
import { useLang } from './i18n.jsx'
import AuthLayout from './AuthLayout.jsx'
import Illustration from './Illustration.jsx'

const LENGTH = 4
const RESEND_SECS = 30

export default function OtpScreen({ phoneNumber, onBack, onVerify, onResend }) {
  const { t } = useLang()
  const [digits, setDigits] = useState(() => Array(LENGTH).fill(''))
  const [left, setLeft] = useState(RESEND_SECS)
  const inputs = useRef([])

  // Resend countdown.
  useEffect(() => {
    if (left <= 0) return
    const id = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(id)
  }, [left])

  const code = digits.join('')

  // Auto-verify once all boxes are filled.
  useEffect(() => {
    if (code.length === LENGTH) {
      const id = setTimeout(() => onVerify?.(code), 250)
      return () => clearTimeout(id)
    }
  }, [code, onVerify])

  const focusBox = (i) => {
    const el = inputs.current[i]
    if (el) el.focus()
  }

  const setAt = (i, val) => {
    setDigits((prev) => {
      const next = [...prev]
      next[i] = val
      return next
    })
  }

  const handleChange = (i, raw) => {
    const val = raw.replace(/\D/g, '')
    if (!val) {
      setAt(i, '')
      return
    }
    // If more than one digit arrives (e.g. quick typing), spread forward.
    const chars = val.split('')
    setDigits((prev) => {
      const next = [...prev]
      let pos = i
      for (const ch of chars) {
        if (pos >= LENGTH) break
        next[pos] = ch
        pos++
      }
      return next
    })
    const nextPos = Math.min(i + chars.length, LENGTH - 1)
    focusBox(nextPos)
  }

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace') {
      if (digits[i]) {
        setAt(i, '')
      } else if (i > 0) {
        setAt(i - 1, '')
        focusBox(i - 1)
      }
    } else if (e.key === 'ArrowLeft' && i > 0) {
      focusBox(i - 1)
    } else if (e.key === 'ArrowRight' && i < LENGTH - 1) {
      focusBox(i + 1)
    }
  }

  const handlePaste = (e) => {
    const text = (e.clipboardData.getData('text') || '').replace(/\D/g, '')
    if (!text) return
    e.preventDefault()
    const chars = text.slice(0, LENGTH).split('')
    const next = Array(LENGTH).fill('')
    chars.forEach((ch, idx) => (next[idx] = ch))
    setDigits(next)
    focusBox(Math.min(chars.length, LENGTH - 1))
  }

  const resend = () => {
    onResend?.()
    setDigits(Array(LENGTH).fill(''))
    setLeft(RESEND_SECS)
    focusBox(0)
  }

  const mmss = `0:${String(left).padStart(2, '0')}`

  return (
    <AuthLayout screen="otp" onBack={onBack} step={2} steps={2}>
      <div className="ps-hero">
        <Illustration name="otp" className="illus-sm" />
      </div>

      <h1 className="ps-title">
        {t.otp.titleLead} <span className="ps-accent">{t.otp.titleAccent}</span>
      </h1>
      <p className="ps-sub">
        {t.otp.sub}
        {phoneNumber ? (
          <>
            {' '}
            <bdi className="otp-num">{phoneNumber}</bdi>
          </>
        ) : null}
      </p>

      <div className="otp-boxes" dir="ltr" onPaste={handlePaste}>
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => (inputs.current[i] = el)}
            className={`otp-box${d ? ' filled' : ''}`}
            type="tel"
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            value={d}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onFocus={(e) => e.target.select()}
            autoFocus={i === 0}
            aria-label={`Digit ${i + 1}`}
          />
        ))}
      </div>

      <div className="otp-resend">
        {left > 0 ? (
          <span className="otp-timer">
            {t.otp.resendIn} <bdi>{mmss}</bdi>
          </span>
        ) : (
          <button className="otp-resend-btn" onClick={resend}>
            {t.otp.resend}
          </button>
        )}
      </div>
    </AuthLayout>
  )
}
