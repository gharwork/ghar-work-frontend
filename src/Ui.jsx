import {
  Component,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { useLang } from './i18n.jsx'
import Icon from './Icons.jsx'

const UiContext = createContext(null)
export function useCopy() {
  const { lang } = useLang()
  return (english, urdu) => (lang === 'ur' && urdu ? urdu : english)
}
export const useUi = () => useContext(UiContext)

export function UiProvider({ children }) {
  const [toast, setToast] = useState(null)
  const notify = useCallback(
    (message, tone = 'success') => setToast({ message, tone, id: Date.now() }),
    []
  )
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(timer)
  }, [toast])
  return (
    <UiContext.Provider value={{ notify }}>
      {children}
      <div
        className="gw-toast-region"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {toast && (
          <div key={toast.id} className={`gw-toast ${toast.tone}`}>
            <Icon name={toast.tone === 'error' ? 'info' : 'check'} />
            <span>{toast.message}</span>
            <button
              className="gw-icon-button"
              aria-label="Dismiss notification"
              onClick={() => setToast(null)}
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        )}
      </div>
    </UiContext.Provider>
  )
}

export function Modal({ title, children, onClose, wide = false }) {
  const ref = useRef(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    const previousOverflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
    }
  }, [])
  return createPortal(
    <dialog
      ref={ref}
      className={`gw-modal${wide ? ' gw-modal-wide' : ''}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const bounds = event.currentTarget.getBoundingClientRect()
          if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
          )
            onClose()
        }
      }}
    >
      <header className="gw-modal-head">
        <h2 id={titleId}>{title}</h2>
        <button
          className="gw-icon-button"
          onClick={onClose}
          aria-label="Close dialog"
          autoFocus
        >
          <Icon name="close" />
        </button>
      </header>
      {children}
    </dialog>,
    document.body
  )
}

export function Photo({ src, alt = '', className = '', eager = false }) {
  const [status, setStatus] = useState('loading')
  const ref = useRef(null)
  useEffect(() => {
    setStatus(
      ref.current?.complete
        ? ref.current.naturalWidth
          ? 'ready'
          : 'error'
        : 'loading'
    )
  }, [src])
  return (
    <span className={`gw-photo ${className} is-${status}`}>
      <span className="gw-photo-placeholder" aria-hidden="true">
        <Icon name="home" size={32} />
      </span>
      <img
        ref={ref}
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setStatus('ready')}
        onError={() => setStatus('error')}
      />
    </span>
  )
}

export function EmptyState({
  icon = 'search',
  title,
  description,
  action,
  onAction,
}) {
  return (
    <div className="gw-empty">
      <span className="gw-empty-art">
        <Icon name={icon} size={34} />
        <i />
        <i />
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      {action && (
        <button className="gw-button gw-primary" onClick={onAction}>
          {action}
          <Icon name="arrow" size={17} />
        </button>
      )}
    </div>
  )
}

export function PageHeading({ eyebrow, title, description, children }) {
  return (
    <header className="gw-page-heading">
      <div>
        {eyebrow && <span className="gw-eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </header>
  )
}

export function PageSkeleton() {
  const copy = useCopy()
  return (
    <div
      className="gw-page-skeleton"
      role="status"
      aria-label={copy('Loading page', 'صفحہ لوڈ ہو رہا ہے')}
    >
      <span className="gw-skeleton skeleton-title" />
      <span className="gw-skeleton skeleton-line" />
      <span className="gw-skeleton skeleton-hero" />
      <div>
        {[0, 1, 2].map((index) => (
          <span key={index} className="gw-skeleton skeleton-card" />
        ))}
      </div>
      <span className="gw-sr-only">
        {copy('Loading page...', 'صفحہ لوڈ ہو رہا ہے')}
      </span>
    </div>
  )
}

export class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error) {
    console.error('GharWork interface error:', error)
  }
  render() {
    if (this.state.failed)
      return (
        <div className="gw-error-page">
          <EmptyState
            icon="info"
            title="Something didn't load correctly"
            description="The page could not be displayed. Reload to reconnect to your account."
            action="Reload page"
            onAction={() => window.location.reload()}
          />
        </div>
      )
    return this.props.children
  }
}
