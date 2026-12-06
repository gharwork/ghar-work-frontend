import { useRef, useState } from 'react'
import { normalizePhone } from './api.js'
import AuthLayout from './AuthLayout.jsx'
import { ErrorNotice, Field, PendingButton } from './ApiUi.jsx'
import { useCopy } from './Ui.jsx'

export default function PhoneScreen({ onBack, onContinue }) {
  const copy = useCopy()
  const [phone, setPhone] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const pending = useRef(false)
  const submit = async (event) => {
    event.preventDefault()
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setError(null)
    try {
      await onContinue(normalizePhone(phone))
    } catch (failure) {
      setError(failure)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  return (
    <AuthLayout
      screen="phone"
      onBack={busy ? undefined : onBack}
      step={1}
      steps={2}
    >
      <h1 className="ps-title">
        {copy('Sign in with your phone', 'فون سے سائن ان کریں')}
      </h1>
      <p className="ps-sub">
        {copy(
          'We will request a six-digit verification code for your number.',
          'آپ کے نمبر پر چھ ہندسوں کا تصدیقی کوڈ بھیجا جائے گا۔'
        )}
      </p>
      <form className="gw-api-form" onSubmit={submit}>
        <Field
          label={copy('Phone number', 'فون نمبر')}
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          maxLength={20}
          placeholder="03001234567"
          value={phone}
          dir="ltr"
          onChange={(event) => setPhone(normalizePhone(event.target.value))}
          error={error?.fields?.phone}
          disabled={busy}
        />
        <ErrorNotice error={error} />
        <PendingButton
          className="gw-button gw-primary fx-shimmer"
          busy={busy}
          type="submit"
        >
          {copy('Send verification code', 'تصدیقی کوڈ بھیجیں')}
        </PendingButton>
      </form>
    </AuthLayout>
  )
}
