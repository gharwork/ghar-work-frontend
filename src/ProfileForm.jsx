import { useRef, useState } from 'react'
import { ApiError, saveProfile } from './api.js'
import { ErrorNotice, Field, PendingButton } from './ApiUi.jsx'
import { useCopy } from './Ui.jsx'
import WorkerProfileForm from './WorkerProfileForm.jsx'
import LocationField from './LocationField.jsx'
import { profileAddressErrors, profileAddressValues } from './location.js'
import { useUnsavedChanges } from './useUnsavedChanges.jsx'

export default function ProfileForm(props) {
  return props.user.role_key === 'WORKER' ? <WorkerProfileForm {...props} /> : <CustomerProfileForm {...props} />
}
function CustomerProfileForm({ user, profile, onSaved, onCancel }) {
  const copy = useCopy()
  const [initial] = useState(() => ({ first_name: profile?.first_name ?? user?.first_name ?? '', last_name: profile?.last_name ?? user?.last_name ?? '', ...profileAddressValues(profile) }))
  const [values, setValues] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const pending = useRef(false)
  const guard = useUnsavedChanges(JSON.stringify(values) !== JSON.stringify(initial), busy)
  const submit = async (event) => {
    event.preventDefault()
    if (pending.current) return
    const fields = profileAddressErrors(values)
    for (const key of ['first_name', 'last_name']) if (!values[key].trim()) fields[key] = 'This field is required.'
    if (Object.keys(fields).length) { setError(new ApiError('Please check the highlighted fields.', 400, fields)); return }
    const payload = {}
    for (const [key, raw] of Object.entries(values)) {
      const value = typeof raw === 'string' ? raw.trim() : raw
      if (!profile || value !== initial[key]) payload[key] = value
    }
    pending.current = true; setBusy(true); setError(null)
    try {
      const saved = Object.keys(payload).length ? await saveProfile('CUSTOMER', payload, profile?.id) : profile
      guard.saved.current = true
      onSaved(saved)
    } catch (failure) { setError(failure) }
    finally { pending.current = false; setBusy(false) }
  }
  return <><form className="gw-api-form" onSubmit={submit} aria-busy={busy}>
    <div className="gw-form-grid">{['first_name', 'last_name'].map((key) => <Field key={key} name={key} label={key === 'first_name' ? copy('First name', 'پہلا نام') : copy('Last name', 'آخری نام')} required maxLength={150} autoComplete={key === 'first_name' ? 'given-name' : 'family-name'} value={values[key]} error={error?.fields?.[key]} disabled={busy} onChange={(event) => { setValues({ ...values, [key]: event.target.value }); setError(null) }} />)}</div>
    <LocationField profileAddress value={values} onChange={(location) => { setValues((current) => ({ ...current, ...location })); setError(null) }} errors={error?.fields || {}} disabled={busy} />
    <div className="gw-form-grid">{['address_line', 'city'].map((key) => <Field key={key} name={key} label={key === 'address_line' ? copy('Area / street address', 'علاقہ / گلی کا پتہ') : copy('City', 'شہر')} required maxLength={key === 'city' ? 100 : 255} autoComplete={key === 'city' ? 'address-level2' : 'address-line1'} value={values[key]} error={error?.fields?.[key]} disabled={busy} onChange={(event) => { setValues({ ...values, [key]: event.target.value, latitude: null, longitude: null, place_id: '', formatted_address: '' }); setError(null) }} />)}</div>
    <ErrorNotice error={error} />
    <div className="gw-api-actions"><PendingButton type="submit" className="gw-button gw-primary" busy={busy}>{profile ? copy('Save changes', 'تبدیلیاں محفوظ کریں') : copy('Save profile', 'پروفائل محفوظ کریں')}</PendingButton>
    {onCancel && <button type="button" className="gw-button gw-secondary" disabled={busy} onClick={() => guard.navigate(onCancel)}>{copy('Cancel', 'منسوخ کریں')}</button>}</div>
  </form>{guard.dialog}</>
}
