import { useRef, useState } from 'react'
import * as api from './api.js'
import { ErrorNotice, Field, PendingButton } from './ApiUi.jsx'
import AuthLayout from './AuthLayout.jsx'
import { useCopy } from './Ui.jsx'

export default function ProfileLookup({ user, onSaved, onCreate, onLogout }) {
  const copy = useCopy()
  const [id, setId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const pending = useRef(false)
  const submit = async (event) => {
    event.preventDefault()
    if (pending.current) return
    pending.current = true; setBusy(true); setError(null)
    try {
      const profile = await api.getProfile(user.role_key, id)
      if (profile.user !== user.id) throw new Error('This profile does not belong to your account.')
      onSaved(profile)
    } catch (failure) { setError(failure) }
    finally { pending.current = false; setBusy(false) }
  }
  return <AuthLayout screen="profile-lookup" onBack={busy ? undefined : onLogout}>
    <h1 className="ps-title">{copy('Continue with your profile', 'اپنے پروفائل کے ساتھ جاری رکھیں')}</h1>
    <p className="ps-sub">{copy('If you already have a profile, restore it using its profile ID. New here? Complete your profile to get started.', 'پہلے سے پروفائل ہے تو اس کی آئی ڈی سے بحال کریں۔ نئے صارف اپنا پروفائل مکمل کریں۔')}</p>
    <form className="gw-api-form" onSubmit={submit}>
      <Field label={copy('Your profile ID', 'آپ کے پروفائل کی آئی ڈی')} value={id} inputMode="numeric" pattern="[1-9][0-9]*" required disabled={busy} onChange={(event) => setId(event.target.value.replace(/\D/g, ''))} />
      <ErrorNotice error={error} />
      <PendingButton className="gw-button gw-primary" type="submit" busy={busy}>{copy('Restore my profile', 'میرا پروفائل بحال کریں')}</PendingButton>
      <button type="button" className="gw-button gw-secondary" disabled={busy} onClick={onCreate}>{copy('Set up a new profile', 'نیا پروفائل بنائیں')}</button>
    </form>
  </AuthLayout>
}
