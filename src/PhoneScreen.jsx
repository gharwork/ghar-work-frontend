import { useMemo, useState } from 'react'
import { useLang } from './i18n.jsx'
import { countries, flagUrl } from './countries.js'
import AuthLayout from './AuthLayout.jsx'
import Illustration from './Illustration.jsx'

function FootLock() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </svg>
  )
}

function Chevron() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 9l6 6 6-6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function PhoneScreen({ onBack, onNext }) {
  const { t } = useLang()
  const [country, setCountry] = useState(
    () => countries.find((c) => c.code === 'PK') || countries[0]
  )
  const [number, setNumber] = useState('')
  const [focused, setFocused] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [query, setQuery] = useState('')

  const digits = number.replace(/\D/g, '')
  const valid = digits.length >= 7

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return countries
    return countries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dial.includes(q) ||
        c.code.toLowerCase().includes(q)
    )
  }, [query])

  const select = (c) => {
    if (!c.enabled) return
    setCountry(c)
    setPickerOpen(false)
    setQuery('')
  }

  return (
    <>
      <AuthLayout screen="phone" onBack={onBack} step={1} steps={2}>
        <div className="ps-hero">
          <Illustration name="phone" className="illus-sm" />
        </div>

        <h1 className="ps-title">
          {t.phone.titleLead}{' '}
          <span className="ps-accent">{t.phone.titleAccent}</span>
        </h1>
        <p className="ps-sub">{t.phone.sub}</p>

        <div className={`phone-field${focused ? ' focused' : ''}`} dir="ltr">
          <button
            type="button"
            className="country-btn"
            onClick={() => setPickerOpen(true)}
            aria-label={country.name}
          >
            <img src={flagUrl(country.code)} alt="" className="flag" />
            <Chevron />
          </button>
          <span className="dial">{country.dial}</span>
          <input
            type="tel"
            inputMode="tel"
            dir="ltr"
            className="num-input"
            value={number}
            onChange={(e) => setNumber(e.target.value.replace(/[^\d\s-]/g, ''))}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            autoFocus
          />
        </div>

        <button
          className="btn btn-primary ps-next"
          disabled={!valid}
          onClick={() => onNext?.(`${country.dial}${digits}`)}
        >
          {t.phone.next} <span className="btn-arrow" aria-hidden="true">→</span>
        </button>

        <p className="ps-foot">
          <span className="ps-foot-ic">
            <FootLock />
          </span>
          <span>{t.phone.footerNote}</span>
        </p>
      </AuthLayout>

      {pickerOpen && (
        <div className="picker-overlay" onClick={() => setPickerOpen(false)}>
          <div className="picker" onClick={(e) => e.stopPropagation()}>
            <div className="picker-head">
              <input
                className="picker-search"
                placeholder={t.phone.search}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
              <button
                className="picker-close"
                onClick={() => setPickerOpen(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <ul className="picker-list">
              {filtered.map((c) => (
                <li key={c.code}>
                  <button
                    className="picker-item"
                    onClick={() => select(c)}
                    disabled={!c.enabled}
                  >
                    <img src={flagUrl(c.code)} alt="" className="flag" />
                    <span className="pi-name">{c.name}</span>
                    {!c.enabled && <span className="pi-soon">Coming soon</span>}
                    <span className="pi-dial">{c.dial}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  )
}
