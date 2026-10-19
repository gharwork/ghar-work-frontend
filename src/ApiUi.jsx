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
  return (
    <div className="gw-form-error" role="alert">
      <p>{error.message || String(error)}</p>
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
