import { useState } from 'react'
import { useLang } from './i18n.jsx'
import AuthLayout from './AuthLayout.jsx'
import Illustration from './Illustration.jsx'

function UserIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.5 20c0-3.6 3.2-6 7.5-6s7.5 2.4 7.5 6" />
    </svg>
  )
}

function FootShield() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l7 3v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  )
}

export default function NameScreen({ onBack, onNext, initialName }) {
  const { t } = useLang()
  const [name, setName] = useState(initialName || '')
  const [submitting, setSubmitting] = useState(false)

  const valid = name.trim().length >= 2

  const submit = () => {
    if (!valid || submitting) return
    // UI only: show the loading state briefly, then continue.
    setSubmitting(true)
    setTimeout(() => onNext?.(name.trim()), 900)
  }

  return (
    <AuthLayout screen="name" onBack={onBack} step={1} steps={2}>
      <div className="ps-hero">
        <Illustration name="name" className="illus-sm" />
      </div>

      <h1 className="ps-title ps-title-center">
        {t.name.titleLead}{' '}
        <span className="ps-accent">{t.name.titleAccent}</span>
      </h1>
      <p className="ps-sub ps-sub-strong">{t.name.sub}</p>
      <p className="ps-hint">{t.name.hint}</p>

      <label className="field-label" htmlFor="fullname">
        {t.name.label}
      </label>
      <div className="name-field">
        <span className="name-lead-ic" aria-hidden="true">
          <UserIcon />
        </span>
        <input
          id="fullname"
          className="name-input"
          type="text"
          value={name}
          placeholder={t.name.placeholder}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          autoFocus
          disabled={submitting}
        />
        {name && !submitting && (
          <button
            className="name-clear"
            onClick={() => setName('')}
            aria-label="Clear"
          >
            ✕
          </button>
        )}
      </div>

      <button
        className="btn btn-primary name-next"
        disabled={!valid || submitting}
        onClick={submit}
      >
        {submitting ? (
          <span className="btn-spinner" aria-hidden="true" />
        ) : (
          <>
            {t.name.next} <span className="btn-arrow" aria-hidden="true">→</span>
          </>
        )}
      </button>

      <p className="ps-foot">
        <span className="ps-foot-ic">
          <FootShield />
        </span>
        <span>
          {t.name.footerNote} {t.name.footerPre}{' '}
          <a href="#" onClick={(e) => e.preventDefault()}>{t.name.terms}</a> {t.name.and}{' '}
          <a href="#" onClick={(e) => e.preventDefault()}>{t.name.privacy}</a>
        </span>
      </p>
    </AuthLayout>
  )
}
