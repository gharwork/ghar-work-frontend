import { useEffect, useRef, useState } from 'react'
import { brand } from './brand.js'
import { useLang } from './i18n.jsx'

/* ---- small line icons -------------------------------------------------- */
function ShieldCheck() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l7 3v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  )
}
function Star() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.2l1-5.8L3.5 9.2l5.9-.9L12 3z" />
    </svg>
  )
}
function Lock() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </svg>
  )
}
function Users() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
      <path d="M16 5.2a3 3 0 0 1 0 5.6M17 14c2.6.3 4.5 2.3 4.5 5" />
    </svg>
  )
}
function Bolt() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
    </svg>
  )
}
function Pin() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.6" />
    </svg>
  )
}
function Globe() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.5 3.8 5.7 3.8 9S14.5 18.5 12 21C9.5 18.5 8.2 15.3 8.2 12S9.5 5.5 12 3z" />
    </svg>
  )
}
function ChevronDown() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}
function BackIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  )
}

/* ---- per-screen left-panel config ------------------------------------- */
const SIDE_HERO = {
  name: 'namescreen',
  phone: 'number',
  otp: 'number',
  passkey: 'passkey',
  mode: 'sideimage',
  location: 'sideimage',
  city: 'sideimage',
}
const SIDE_LAYOUT = {
  name: 'cards',
  phone: 'features',
  otp: 'features',
  passkey: 'cards',
  mode: 'cards',
  location: 'features',
  city: 'cards',
}
const SIDE_ICONS = {
  name: [ShieldCheck, Star, Lock],
  phone: [Users, Lock, Star],
  otp: [Lock, ShieldCheck, Star],
  passkey: [Bolt, ShieldCheck, Lock],
  mode: [ShieldCheck, Star, Lock],
  location: [Pin, ShieldCheck, Star],
  city: [Pin, ShieldCheck, Star],
}

/* ---- language pill dropdown ------------------------------------------- */
function LangPill() {
  const { lang, setLang } = useLang()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])
  const current = lang === 'ur' ? 'اردو' : 'English'
  const pick = (l) => {
    setLang(l)
    setOpen(false)
  }
  return (
    <div className="lang-pill-wrap" ref={ref}>
      <button
        className="lang-pill"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Globe />
        <span className="lang-pill-label">{current}</span>
        <ChevronDown />
      </button>
      {open && (
        <ul className="lang-menu" role="listbox">
          <li>
            <button
              className={lang === 'en' ? 'active' : ''}
              onClick={() => pick('en')}
            >
              English
            </button>
          </li>
          <li>
            <button
              className={lang === 'ur' ? 'active' : ''}
              onClick={() => pick('ur')}
            >
              اردو
            </button>
          </li>
        </ul>
      )}
    </div>
  )
}

/* ---- shared shell ------------------------------------------------------ */
// Mobile: single column (header + illustration + form).
// Desktop: split — a per-screen violet marketing panel on the left and the
// form on the right, matching the GharWork mockups. Layout stays LTR in both
// languages (only the text is translated).
export default function AuthLayout({ children, screen = 'name', onBack, step, steps }) {
  const { t } = useLang()
  const side = t.sides?.[screen] || {}
  const hero = SIDE_HERO[screen] || 'sideimage'
  const layout = SIDE_LAYOUT[screen] || 'cards'
  const icons = SIDE_ICONS[screen] || [ShieldCheck, Star, Lock]
  const items = side.items || []

  return (
    <div className="auth">
      <aside className="auth-side" aria-hidden="true">
        <div className="auth-side-top">
          <img src={brand.logo} alt="" className="auth-side-logo" />
          <span className="auth-side-brand">
            <span className="auth-side-name">{brand.name}</span>
            {side.brandSub && (
              <span className="auth-side-brandsub">{side.brandSub}</span>
            )}
          </span>
        </div>

        {side.title && (
          <div className="auth-side-copy">
            <h2 className="auth-side-title">
              {side.title}
              {side.titleAccent && (
                <span className="auth-side-accent">{side.titleAccent}</span>
              )}
            </h2>
            {side.sub && <p className="auth-side-sub">{side.sub}</p>}
          </div>
        )}

        <div className="auth-side-hero">
          <img src={`/${hero}.png`} alt="" />
        </div>

        {items.length > 0 && (
          <ul className={`auth-side-items is-${layout}`}>
            {items.map((it, i) => {
              const Icon = icons[i] || ShieldCheck
              return (
                <li className="auth-side-item" key={i}>
                  <span className="auth-side-item-ic">
                    <Icon />
                  </span>
                  <span className="auth-side-item-text">
                    <span className="auth-side-item-title">{it.title}</span>
                    <span className="auth-side-item-sub">{it.sub}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        )}

        <p className="auth-side-tag">— {t.ob.tagline}</p>
      </aside>

      <section className="auth-panel">
        <div className="auth-inner">
          <div className="ps-head">
            {onBack ? (
              <button className="ps-back" onClick={onBack} aria-label={t.phone.back}>
                <BackIcon />
              </button>
            ) : (
              <span className="ps-head-spacer" />
            )}
            <LangPill />
          </div>

          {steps ? (
            <div className="ps-progress">
              <div className="ps-progress-label">
                {step} {t.of} {steps}
              </div>
              <div className="ps-progress-track">
                <div
                  className="ps-progress-fill"
                  style={{ width: `${(step / steps) * 100}%` }}
                />
              </div>
            </div>
          ) : null}

          {children}
        </div>
      </section>
    </div>
  )
}
