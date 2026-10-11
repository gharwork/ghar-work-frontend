import { brand } from './brand.js'
import { useLang } from './i18n.jsx'
import GoogleOverlay from './GoogleOverlay.jsx'

function GoogleG() {
  return (
    <svg className="g-icon" viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.2 17.7 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.5 3-2.2 5.5-4.7 7.2l7.3 5.7c4.3-3.9 6.8-9.8 6.8-17.4z"/>
      <path fill="#FBBC05" d="M10.5 28.3c-.5-1.4-.8-2.9-.8-4.3s.3-2.9.8-4.3l-7.9-6.1C1 16.7 0 20.2 0 24s1 7.3 2.6 10.4l7.9-6.1z"/>
      <path fill="#34A853" d="M24 48c6.3 0 11.6-2.1 15.5-5.7l-7.3-5.7c-2 1.4-4.7 2.3-8.2 2.3-6.3 0-11.6-3.7-13.5-9.1l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/>
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L20 13l2 5v3a1 1 0 0 1-1 1A17 17 0 0 1 4 5a1 1 0 0 1 1-1z" />
    </svg>
  )
}

function ChevronR() {
  return (
    <svg className="btn-chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  )
}

function ShieldIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l7 3v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" />
    </svg>
  )
}

function StarIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8L6.3 19.6l1-6L3 9.4l6-.9L12 3z" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  )
}

function GearIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2.1 2.1M16.9 16.9 19 19M19 5l-2.1 2.1M7.1 16.9 5 19" />
    </svg>
  )
}

function PeopleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <path d="M16 5.5a3 3 0 0 1 0 5.8M17 14.2A5.5 5.5 0 0 1 20.5 19" />
    </svg>
  )
}

const CHIP_ICONS = [GearIcon, PeopleIcon, StarIcon, ShieldIcon]

export default function OnboardingScreen({ onPhone, onGoogle }) {
  const { t, toggle } = useLang()

  const LangToggle = () => (
    <button className="lang-toggle" onClick={toggle}>
      {t.toggleTo}
    </button>
  )

  return (
    <div className="onboarding">
      {/* ---------- MOBILE layout (unchanged phone view) ---------- */}
      <div className="ob-inner ob-mobile">
        <LangToggle />

        <header className="ob-top">
          <img src={brand.logo} alt={`${brand.name} logo`} className="ob-top-logo" />
          <span className="ob-top-name">{brand.name}</span>
        </header>

        <div className="ob-hero">
          <svg className="ob-shield" viewBox="0 0 200 220" aria-hidden="true">
            <path
              d="M20,28 Q20,16 32,16 L168,16 Q180,16 180,28 L180,118 Q180,172 100,208 Q20,172 20,118 Z"
              fill="var(--brand)"
            />
          </svg>
          <img src={brand.hero} alt="" className="ob-hero-img" />
        </div>

        <div className="ob-body">
          <h1 className="ob-title">
            {t.ob.titleLead} <span className="ob-accent">{t.ob.titleAccent}</span>
          </h1>
          <p className="ob-sub">
            {t.ob.sub1}
            <br />
            {t.ob.sub2}
          </p>

          <div className="ob-actions">
            <span className="g-slot">
              <button className="btn btn-dark" type="button">
                <GoogleG />
                <span>{t.ob.google}</span>
              </button>
              <GoogleOverlay onCredential={onGoogle} />
            </span>
            <button className="btn btn-light" onClick={onPhone}>
              {t.ob.phone}
            </button>
          </div>

          <p className="ob-footer">
            {t.ob.footerPre} <a href="#">{t.ob.terms}</a> {t.ob.and}{' '}
            <a href="#">{t.ob.privacy}</a>
            {t.ob.footerPost ? ` ${t.ob.footerPost}` : ''}
          </p>
        </div>
      </div>

      {/* ---------- DESKTOP split (full-bleed hero + curved panel) ---------- */}
      <div className="ob2">
        <div className="ob2-media">
          <img src="/sideimage.png" alt="" className="ob2-media-img" />
        </div>

        <div className="ob2-panel">
          <div className="ob2-panel-inner">
            <div className="ob2-top">
              <div className="ob2-brand">
                <img src={brand.logo} alt={`${brand.name} logo`} className="ob2-brand-logo" />
                <span className="ob2-brand-name">{brand.name}</span>
              </div>
              <LangToggle />
            </div>

            <h1 className="ob2-title">
              {t.ob.titleLead} <span className="ob-accent">{t.ob.titleAccent}</span>
            </h1>
            <p className="ob2-sub">
              {t.ob.sub1}
              <br />
              {t.ob.sub2}
            </p>

            <div className="ob2-actions">
              <span className="g-slot">
                <button className="btn btn-dark ob2-btn" type="button">
                  <GoogleG />
                  <span>{t.ob.google}</span>
                  <ChevronR />
                </button>
                <GoogleOverlay onCredential={onGoogle} />
              </span>
              <button className="btn btn-light ob2-btn" onClick={onPhone}>
                <PhoneIcon />
                <span>{t.ob.phone}</span>
                <ChevronR />
              </button>
            </div>

            <div className="ob2-or">
              <span>{t.ob.orText}</span>
            </div>

            <div className="ob2-chips">
              {t.ob.chips.map((label, i) => {
                const Icon = CHIP_ICONS[i]
                return (
                  <div className="ob2-chip" key={label}>
                    <span className="ob2-chip-ic">
                      <Icon />
                    </span>
                    <span className="ob2-chip-label">{label}</span>
                  </div>
                )
              })}
            </div>

            <p className="ob2-footer">
              {t.ob.footerPre} <a href="#">{t.ob.terms}</a> {t.ob.and}{' '}
              <a href="#">{t.ob.privacy}</a>
              {t.ob.footerPost ? ` ${t.ob.footerPost}` : ''}
            </p>
          </div>
        </div>
      </div>
      {/* APPEND_DESKTOP */}
    </div>
  )
}

