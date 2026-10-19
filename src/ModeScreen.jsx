import { useRef, useState } from 'react'
import AuthLayout from './AuthLayout.jsx'
import { listRoles } from './api.js'
import { ErrorNotice, PendingButton, useRemote } from './ApiUi.jsx'
import { useCopy } from './Ui.jsx'

export default function ModeScreen({ onBack, onSelect }) {
  const copy = useCopy()
  const roles = useRemote(listRoles)
  const [selected, setSelected] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const pending = useRef(false)
  const submit = async (event) => {
    event.preventDefault()
    if (!selected || pending.current) return
    pending.current = true
    setBusy(true)
    setError(null)
    try {
      await onSelect(selected)
    } catch (failure) {
      setError(failure)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  const available = (roles.data || []).filter(
    (role) =>
      ['CUSTOMER', 'WORKER'].includes(role.role_key) && role.is_active !== false
  )
  return (
    <AuthLayout screen="mode" onBack={busy ? undefined : onBack}>
      <h1 className="ps-title">
        {copy('How will you use GharWork?', 'گھر ورک کیسے استعمال کریں گے؟')}
      </h1>
      <p className="ps-sub">
        {copy(
          'Choose carefully. Your account role is permanent and cannot be changed.',
          'احتیاط سے منتخب کریں۔ اکاؤنٹ کا کردار بعد میں تبدیل نہیں ہو سکتا۔'
        )}
      </p>
      {roles.loading && (
        <p role="status">
          <span className="gw-spinner" />{' '}
          {copy('Loading roles...', 'کردار لوڈ ہو رہے ہیں...')}
        </p>
      )}
      <ErrorNotice error={roles.error} onRetry={roles.retry} />
      {!roles.loading && !roles.error && !available.length && (
        <p>
          {copy(
            'No account roles are available yet.',
            'ابھی کوئی کردار دستیاب نہیں۔'
          )}
        </p>
      )}
      <form className="gw-api-form" onSubmit={submit}>
        {available.map((role) => (
          <label
            className={`gw-role-choice${selected === role.role_key ? ' selected' : ''}`}
            key={role.id}
          >
            <input
              type="radio"
              name="role"
              value={role.role_key}
              checked={selected === role.role_key}
              disabled={busy}
              onChange={() => setSelected(role.role_key)}
            />
            <span>
              <strong>{role.role_display_name}</strong>
              <small>
                {role.role_key === 'CUSTOMER'
                  ? copy(
                      'Set up your home profile',
                      'اپنا گھریلو پروفائل بنائیں'
                    )
                  : copy(
                      'Create your professional profile',
                      'اپنا پیشہ ورانہ پروفائل بنائیں'
                    )}
              </small>
            </span>
          </label>
        ))}
        <ErrorNotice error={error} />
        <PendingButton
          type="submit"
          className="gw-button gw-primary"
          busy={busy}
          disabled={!selected}
        >
          {copy('Confirm permanent role', 'مستقل کردار کی تصدیق کریں')}
        </PendingButton>
      </form>
    </AuthLayout>
  )
}
