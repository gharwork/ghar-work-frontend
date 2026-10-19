import { useRef, useState } from 'react'
import { saveProfile } from './api.js'
import { ErrorNotice, Field, PendingButton } from './ApiUi.jsx'
import { useCopy } from './Ui.jsx'
import WorkerProfileForm from './WorkerProfileForm.jsx'

function valuesFor(user, profile) {
  return {
    first_name: profile?.first_name ?? user?.first_name ?? '',
    last_name: profile?.last_name ?? user?.last_name ?? '',
    address_line: profile?.address_line ?? '',
    city: profile?.city ?? '',
  }
}

export default function ProfileForm(props) {
  return props.user.role_key === 'WORKER' ? (
    <WorkerProfileForm {...props} />
  ) : (
    <CustomerProfileForm {...props} />
  )
}

function CustomerProfileForm({ user, profile, onSaved, onCancel }) {
  const copy = useCopy()
  const [initial] = useState(() => valuesFor(user, profile))
  const [values, setValues] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const pending = useRef(false)
  const change = (field, value) =>
    setValues((current) => ({ ...current, [field]: value }))
  const input = (field, label, options = {}) => (
    <Field
      key={field}
      name={field}
      label={label}
      value={values[field]}
      onChange={(event) => change(field, event.target.value)}
      error={error?.fields?.[field]}
      disabled={busy}
      {...options}
    />
  )
  const submit = async (event) => {
    event.preventDefault()
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setError(null)
    const fields = ['first_name', 'last_name', 'address_line', 'city']
    const payload = {}
    for (const field of fields) {
      let value = values[field]
      if (typeof value === 'string') value = value.trim()
      if (profile && JSON.stringify(value) === JSON.stringify(initial[field]))
        continue
      payload[field] = value
    }
    if (profile && ('city' in payload || 'address_line' in payload)) {
      Object.assign(payload, {
        formatted_address: null,
        latitude: null,
        longitude: null,
        place_id: null,
      })
    }
    try {
      const saved = Object.keys(payload).length
        ? await saveProfile(user.role_key, payload, profile?.id)
        : profile
      onSaved(saved)
    } catch (failure) {
      setError(failure)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  return (
    <form className="gw-api-form" onSubmit={submit} aria-busy={busy}>
      <div className="gw-form-grid">
        {input('first_name', copy('First name', 'پہلا نام'), {
          required: true,
          maxLength: 150,
          autoComplete: 'given-name',
        })}
        {input('last_name', copy('Last name', 'آخری نام'), {
          required: true,
          maxLength: 150,
          autoComplete: 'family-name',
        })}
      </div>
      {input(
        'address_line',
        copy('Street / area address', 'گلی / علاقے کا پتہ'),
        { required: true, maxLength: 255, autoComplete: 'street-address' }
      )}
      {input('city', copy('City', 'شہر'), {
        required: true,
        maxLength: 100,
        autoComplete: 'address-level2',
      })}
      <ErrorNotice error={error} />
      <div className="gw-api-actions">
        <PendingButton
          className="gw-button gw-primary"
          type="submit"
          busy={busy}
        >
          {copy(
            profile ? 'Save changes' : 'Save profile',
            profile ? 'تبدیلیاں محفوظ کریں' : 'پروفائل محفوظ کریں'
          )}
        </PendingButton>
        {onCancel && (
          <button
            type="button"
            className="gw-button gw-secondary"
            disabled={busy}
            onClick={onCancel}
          >
            {copy('Cancel', 'منسوخ کریں')}
          </button>
        )}
      </div>
    </form>
  )
}
