import { useEffect, useRef, useState } from 'react'
import AuthLayout from './AuthLayout.jsx'
import { ErrorNotice, PendingButton } from './ApiUi.jsx'
import CodeBoxes from './components/fx/CodeBoxes.jsx'
import CountdownRing from './components/fx/CountdownRing.jsx'
import { useCopy } from './Ui.jsx'

export function OtpForm({
  phoneNumber,
  expiresIn = 300,
  onVerify,
  onResend,
  onBusyChange,
}) {
  const copy = useCopy()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState(null)
  const [deadline, setDeadline] = useState(() => Date.now() + expiresIn * 1000)
  const [resendAt, setResendAt] = useState(() => Date.now() + 30000)
  const [now, setNow] = useState(Date.now)
  const pending = useRef(false)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const remaining = Math.max(0, Math.ceil((deadline - now) / 1000))
  const wait = Math.max(0, Math.ceil((resendAt - now) / 1000))
  const run = async (action) => {
    if (pending.current) return
    pending.current = true
    setBusy(action)
    onBusyChange?.(true)
    setError(null)
    try {
      if (action === 'verify') await onVerify(code)
      else {
        const result = await onResend()
        setCode('')
        setNow(Date.now())
        setDeadline(Date.now() + (result?.expires_in ?? 300) * 1000)
        setResendAt(Date.now() + 30000)
      }
    } catch (failure) {
      setError(failure)
    } finally {
      pending.current = false
      setBusy('')
      onBusyChange?.(false)
    }
  }
  return (
    <form
      className="gw-api-form"
      onSubmit={(event) => {
        event.preventDefault()
        if (code.length === 6 && remaining > 0) run('verify')
      }}
    >
      <p>
        {copy('Enter the code sent to', 'اس نمبر پر بھیجا گیا کوڈ درج کریں')}{' '}
        <bdi>{phoneNumber}</bdi>.
      </p>
      <CodeBoxes
        label={copy('Six-digit code', 'چھ ہندسوں کا کوڈ')}
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        autoFocus
        required
        value={code}
        onChange={(event) =>
          setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
        }
        disabled={!!busy}
        error={error?.fields?.code}
        invalid={!!error}
        className="gw-otp-input"
      />
      <CountdownRing remaining={remaining}>
        {remaining
          ? copy(
              `Code expires in ${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`,
              `کوڈ ${remaining} سیکنڈ میں ختم ہو جائے گا`
            )
          : copy(
              'Code expired. Request a new code.',
              'کوڈ ختم ہو گیا ہے۔ نیا کوڈ منگوائیں۔'
            )}
      </CountdownRing>
      <ErrorNotice error={error} />
      <PendingButton
        type="submit"
        className="gw-button gw-primary fx-shimmer"
        busy={busy === 'verify'}
        disabled={!!busy || code.length !== 6 || !remaining}
      >
        {copy('Verify and continue', 'تصدیق کریں اور آگے بڑھیں')}
      </PendingButton>
      <PendingButton
        type="button"
        className="gw-button gw-secondary fx-ready"
        busy={busy === 'resend'}
        disabled={!!busy || wait > 0}
        onClick={() => run('resend')}
      >
        {wait
          ? copy(`Resend in ${wait}s`, `${wait} سیکنڈ بعد دوبارہ بھیجیں`)
          : copy('Resend code', 'کوڈ دوبارہ بھیجیں')}
      </PendingButton>
    </form>
  )
}

export default function OtpScreen(props) {
  const copy = useCopy()
  const [busy, setBusy] = useState(false)
  return (
    <AuthLayout
      screen="otp"
      onBack={busy ? undefined : props.onBack}
      step={2}
      steps={2}
    >
      <h1 className="ps-title">
        {copy('Check your phone', 'اپنا فون چیک کریں')}
      </h1>
      <OtpForm {...props} onBusyChange={setBusy} />
    </AuthLayout>
  )
}
