import { useEffect, useId, useMemo, useState } from 'react'
import { useCopy } from './Ui.jsx'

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

export function ErrorNotice({ error, onRetry }) {
  const copy = useCopy()
  if (!error) return null
  const diagnostics = error.diagnostics
  const message =
    error.code === 'invalid_response'
      ? copy(
          error.message,
          error.status >= 500
            ? `گھر ورک فی الحال دستیاب نہیں ہے (HTTP ${error.status})۔ کچھ دیر بعد دوبارہ کوشش کریں۔`
            : `سرور سے درست جواب موصول نہیں ہوا (HTTP ${error.status})۔ دوبارہ کوشش کریں۔`
        )
      : error.message || String(error)
  return (
    <div className="gw-form-error" role="alert">
      <p>{message}</p>
      {error.fields && typeof error.fields === 'object' && (
        <ul>
          {Object.entries(error.fields).map(([field, messages]) => (
            <li key={field}>
              {field.replaceAll('_', ' ')}:{' '}
              {Array.isArray(messages) ? messages.join(' ') : String(messages)}
            </li>
          ))}
        </ul>
      )}
      {diagnostics && (
        <details className="gw-error-details">
          <summary>{copy('Request details', 'درخواست کی تفصیل')}</summary>
          <dl>
            <div>
              <dt>{copy('Request', 'درخواست')}</dt>
              <dd dir="ltr">
                <code>{`${diagnostics.method} ${diagnostics.path}`}</code>
              </dd>
            </div>
            <div>
              <dt>{copy('Response', 'جواب')}</dt>
              <dd dir="ltr">
                {error.status ? (
                  <code>{`HTTP ${error.status} / ${diagnostics.contentType || 'unknown'}`}</code>
                ) : (
                  copy('No response', 'جواب موصول نہیں ہوا')
                )}
              </dd>
            </div>
            <div>
              <dt>{copy('Time (UTC)', 'وقت (UTC)')}</dt>
              <dd dir="ltr">
                <code>{diagnostics.occurredAt}</code>
              </dd>
            </div>
            {diagnostics.requestId && (
              <div>
                <dt>{copy('Request ID', 'درخواست کا حوالہ')}</dt>
                <dd dir="ltr">
                  <code>{diagnostics.requestId}</code>
                </dd>
              </div>
            )}
          </dl>
        </details>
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
