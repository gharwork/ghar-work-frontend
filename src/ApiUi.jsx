import { useEffect, useId, useMemo, useState } from 'react'
import { useCopy } from './Ui.jsx'
import { isMissingRoute } from './api.js'

export function useRemote(loader, dependencies = []) {
  const [revision, setRevision] = useState(0)
  const requestKey = useMemo(() => ({}), [...dependencies, revision])
  const [state, setState] = useState({ loading: true, data: null, error: null })
  useEffect(() => {
    const controller = new AbortController()
    let active = true
    setState({ requestKey, loading: true, data: null, error: null })
    Promise.resolve()
      .then(() => loader(controller.signal))
      .then(
        (data) => {
          if (active)
            setState({ requestKey, loading: false, data, error: null })
        },
        (error) => {
          if (active && error.name !== 'AbortError')
            setState({ requestKey, loading: false, data: null, error })
        }
      )
    return () => {
      active = false
      controller.abort()
    }
  }, [requestKey])
  const current =
    state.requestKey === requestKey
      ? state
      : { loading: true, data: null, error: null }
  return { ...current, retry: () => setRevision((value) => value + 1) }
}

export function customerErrorMessage(error, copy) {
  let message = error.message
  if (error.status === 0) {
    message = copy('Check your internet connection and try again.', 'انٹرنیٹ کنکشن چیک کریں اور دوبارہ کوشش کریں۔')
  } else if (error.message === 'We could not send the verification code. Please try again.') {
    message = copy('The code could not be sent. Please try again shortly.', 'کوڈ نہیں بھیجا جا سکا۔ کچھ دیر بعد دوبارہ کوشش کریں۔')
  } else if (error.status === 429) {
    message = copy('Please wait a moment before trying again.', 'دوبارہ کوشش کرنے سے پہلے تھوڑا انتظار کریں۔')
  } else if (isMissingRoute(error)) {
    message = copy('This feature is currently unavailable.', 'یہ سہولت فی الحال دستیاب نہیں ہے۔')
  } else if (error.code === 'invalid_response' || error.status >= 500 || /^Request failed/.test(message || '')) {
    message = error.diagnostics?.method === 'GET'
      ? copy('This information is temporarily unavailable.', 'یہ معلومات فی الحال دستیاب نہیں ہیں۔')
      : copy('We couldn’t confirm the result. Check before trying again.', 'نتیجے کی تصدیق نہیں ہو سکی۔ دوبارہ کوشش کرنے سے پہلے چیک کریں۔')
  } else if (message === 'Validation failed.') {
    message = copy('Check the highlighted fields and try again.', 'نشان زدہ خانے چیک کریں اور دوبارہ کوشش کریں۔')
  } else if (/Invalid Google token|Google ID is missing/.test(message || '')) {
    message = copy('Please sign in with Google again, or continue with your phone.', 'گوگل سے دوبارہ سائن ان کریں یا فون استعمال کریں۔')
  }
  return message || copy('Please try again.', 'دوبارہ کوشش کریں۔')
}

export function ErrorNotice({ error, onRetry }) {
  const copy = useCopy()
  if (!error) return null
  const unavailable = onRetry && (isMissingRoute(error) || error.status >= 500 || error.status === 0)
  return (
    <div className={unavailable ? 'gw-retry-notice' : 'gw-form-error'} role={unavailable ? 'status' : 'alert'}>
      <p>{customerErrorMessage(error, copy)}</p>
      {error.status === 400 && error.fields && typeof error.fields === 'object' && (
        <ul>
          {Object.entries(error.fields).map(([field, messages]) => (
            <li key={field}>
              {field.replaceAll('_', ' ')}:{' '}
              {Array.isArray(messages) ? messages.join(' ') : String(messages)}
            </li>
          ))}
        </ul>
      )}
      {onRetry && (
        <button
          type="button"
          className="gw-button gw-secondary"
          onClick={onRetry}
        >
          {copy('Try again', 'دوبارہ کوشش کریں')}
        </button>
      )}
    </div>
  )
}

export function Field({ label, error, multiline, ...props }) {
  const id = useId()
  const Input = multiline ? 'textarea' : 'input'
  const text = Array.isArray(error) ? error.join(' ') : error
  return (
    <label className="gw-field" htmlFor={id}>
      <span>
        {label}
        {props.required ? ' *' : ''}
      </span>
      <Input
        {...props}
        id={id}
        aria-invalid={!!text}
        aria-describedby={text ? `${id}-error` : undefined}
      />
      {text && (
        <small id={`${id}-error`} className="gw-input-error">
          {text}
        </small>
      )}
    </label>
  )
}

export function PendingButton({ busy, children, ...props }) {
  return (
    <button {...props} disabled={busy || props.disabled} aria-busy={busy}>
      {busy && <span className="gw-spinner" />}
      {children}
    </button>
  )
}
