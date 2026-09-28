import { useState } from 'react'
import { brand } from './brand.js'
import { useLang } from './i18n.jsx'
import { useTheme } from './theme.jsx'

/* ---- category + row icons --------------------------------------------- */
function SlidersIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 8h10M18 8h2M4 16h4M12 16h8" />
      <circle cx="16" cy="8" r="2" /><circle cx="10" cy="16" r="2" />
    </svg>
  )
}
function BellIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6zM10 20a2 2 0 0 0 4 0" />
    </svg>
  )
}
function ShieldIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l7 3v5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  )
}
function PinIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.6" />
    </svg>
  )
}
function CardIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M3 10h18M7 15h4" />
    </svg>
  )
}
function GlobeIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.4 2.5 15.6 0 18M12 3c-2.5 2.4-2.5 15.6 0 18" />
    </svg>
  )
}
function HeadsetIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 13a8 8 0 0 1 16 0M4 13v3a2 2 0 0 0 2 2h1v-6H6a2 2 0 0 0-2 1zM20 13v3a2 2 0 0 1-2 2h-1v-6h1a2 2 0 0 1 2 1z" />
      <path d="M17 18a4 4 0 0 1-4 3h-1" />
    </svg>
  )
}
function InfoIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" />
    </svg>
  )
}
function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  )
}
function BackIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 6l-6 6 6 6" />
    </svg>
  )
}
function LogoutIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
      <path d="M10 8l-4 4 4 4M6 12h10" />
    </svg>
  )
}
function PlusIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}
function HomeIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 11l8-7 8 7M6 10v9h12v-9" />
    </svg>
  )
}
function BriefcaseIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="7" width="18" height="13" rx="2.5" />
      <path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7" />
    </svg>
  )
}
function DotsIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" stroke="none" aria-hidden="true">
      <circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" />
    </svg>
  )
}
function CheckIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12l4 4 10-10" />
    </svg>
  )
}
function Mastercard() {
  return (
    <svg viewBox="0 0 36 24" width="34" height="22" aria-hidden="true">
      <rect width="36" height="24" rx="4" fill="#f7f7fb" />
      <circle cx="15" cy="12" r="6.5" fill="#eb001b" />
      <circle cx="21" cy="12" r="6.5" fill="#f79e1b" fillOpacity="0.9" />
    </svg>
  )
}
function LockIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  )
}
function EyeIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" />
    </svg>
  )
}
function UsersIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.2 2.7-5 6-5s6 1.8 6 5" />
      <path d="M16 5.2a3.2 3.2 0 0 1 0 5.6M17 15c2.5.4 4 2.1 4 5" />
    </svg>
  )
}
function TrashIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" />
    </svg>
  )
}
function StarIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.2l1-5.8L3.5 9.2l5.9-.9L12 3z" />
    </svg>
  )
}
function ShareIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" />
      <path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6" />
    </svg>
  )
}
function FileIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 13h6M9 16h6" />
    </svg>
  )
}
const NAV_ICONS = {
  general: SlidersIc, notifications: BellIc, privacy: ShieldIc, addresses: PinIc,
  payment: CardIc, language: GlobeIc, help: HeadsetIc, about: InfoIc,
}
const HELP_ICONS = { faq: InfoIc, contact: HeadsetIc, report: FileIc, terms: FileIc, privacy: ShieldIc }
const ABOUT_ICONS = { rate: StarIc, share: ShareIc, licenses: FileIc }

/* ---- reusable rows ----------------------------------------------------- */
function Toggle({ on, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onChange} className={`set-toggle${on ? ' on' : ''}`}>
      <span className="set-toggle-knob" />
    </button>
  )
}
function ToggleRow({ Icon, item, on, onChange }) {
  return (
    <li className="set-row">
      {Icon ? <span className="set-row-ic"><Icon /></span> : null}
      <span className="set-row-text">
        <span className="set-row-name">{item.name}</span>
        <span className="set-row-sub">{item.sub}</span>
      </span>
      <Toggle on={on} onChange={onChange} />
    </li>
  )
}
function LinkRow({ Icon, name, sub, danger, onClick, right }) {
  return (
    <li>
      <button type="button" className={`set-link${danger ? ' danger' : ''}`} onClick={onClick}>
        {Icon ? <span className="set-row-ic"><Icon /></span> : null}
        <span className="set-row-text">
          <span className="set-row-name">{name}</span>
          {sub ? <span className="set-row-sub">{sub}</span> : null}
        </span>
        {right || <span className="set-link-chev"><Chevron /></span>}
      </button>
    </li>
  )
}
/* ---- panels (only the selected one is rendered) ----------------------- */
function GeneralPanel({ s, toggles, flip, distance, setDistance, isDark, toggleTheme }) {
  const g = s.general
  return (
    <ul className="set-list">
      <ToggleRow item={g.darkMode} on={isDark} onChange={toggleTheme} />
      <ToggleRow item={g.autoLocation} on={toggles.autoLocation} onChange={() => flip('autoLocation')} />
      <ToggleRow item={g.sound} on={toggles.sound} onChange={() => flip('sound')} />
      <li className="set-row set-row--stack">
        <span className="set-row-text">
          <span className="set-row-name">{g.distance.name}</span>
          <span className="set-row-sub">{g.distance.sub}</span>
        </span>
        <div className="set-seg">
          <button type="button" className={distance === 'km' ? 'active' : ''} onClick={() => setDistance('km')}>{g.km}</button>
          <button type="button" className={distance === 'mi' ? 'active' : ''} onClick={() => setDistance('mi')}>{g.mi}</button>
        </div>
      </li>
    </ul>
  )
}
function NotificationsPanel({ s, toggles, flip }) {
  return (
    <ul className="set-list">
      {s.notifications.items.map((it) => (
        <ToggleRow key={it.key} item={it} on={!!toggles[it.key]} onChange={() => flip(it.key)} />
      ))}
    </ul>
  )
}
function PrivacyPanel({ s, toggles, flip }) {
  const p = s.privacy
  return (
    <ul className="set-list">
      <LinkRow Icon={LockIc} name={p.password.name} sub={p.password.sub} />
      <ToggleRow Icon={ShieldIc} item={p.twoFactor} on={toggles.twoFactor} onChange={() => flip('twoFactor')} />
      <ToggleRow Icon={EyeIc} item={p.biometric} on={toggles.biometric} onChange={() => flip('biometric')} />
      <LinkRow Icon={EyeIc} name={p.profile.name} sub={p.profile.sub} />
      <LinkRow Icon={UsersIc} name={p.blocked.name} sub={p.blocked.sub} />
      <LinkRow Icon={TrashIc} name={p.delete.name} sub={p.delete.sub} danger />
    </ul>
  )
}
function AddressesPanel({ s, savedPlaces }) {
  return (
    <>
      <ul className="set-addr">
        {savedPlaces.map((pl, i) => (
          <li key={i}>
            <span className="set-addr-ic">{i === 0 ? <HomeIc /> : <BriefcaseIc />}</span>
            <span className="set-row-text">
              <span className="set-row-name">{pl.name}</span>
              <span className="set-row-sub">{pl.detail}</span>
            </span>
            <button className="set-icon-more" aria-label="More"><DotsIc /></button>
          </li>
        ))}
      </ul>
      <button className="set-add"><span className="set-add-ic"><PlusIc /></span> {s.addresses.add}</button>
    </>
  )
}
function PaymentPanel({ s }) {
  return (
    <>
      <div className="set-pay">
        <span className="set-pay-brand"><Mastercard /></span>
        <span className="set-row-text">
          <span className="set-pay-num">{s.payment.cardNumber}</span>
          <span className="set-row-sub">{s.payment.cardExpires}</span>
        </span>
        <button className="set-icon-more" aria-label="More"><DotsIc /></button>
      </div>
      <button className="set-add"><span className="set-add-ic"><PlusIc /></span> {s.payment.add}</button>
    </>
  )
}
function LanguagePanel({ s, lang, setLang }) {
  const opts = [{ key: 'en', label: 'English' }, { key: 'ur', label: 'اردو' }]
  return (
    <>
      <ul className="set-list">
        {opts.map((o) => (
          <li key={o.key}>
            <button type="button" className={`set-link${lang === o.key ? ' selected' : ''}`} onClick={() => setLang(o.key)}>
              <span className="set-row-ic"><GlobeIc /></span>
              <span className="set-row-text"><span className="set-row-name">{o.label}</span></span>
              {lang === o.key ? <span className="set-radio on"><CheckIc /></span> : <span className="set-radio" />}
            </button>
          </li>
        ))}
      </ul>
      <p className="set-note">{s.language.note}</p>
    </>
  )
}
function HelpPanel({ s }) {
  return (
    <ul className="set-list">
      {s.help.items.map((it) => (
        <LinkRow key={it.key} Icon={HELP_ICONS[it.key] || InfoIc} name={it.name} sub={it.sub} />
      ))}
    </ul>
  )
}
function AboutPanel({ s, brand }) {
  return (
    <>
      <div className="set-about">
        <img src={brand.logo} alt="" className="set-about-logo" />
        <span className="set-about-name">{brand.name}</span>
        <span className="set-about-ver">{s.about.version} {s.about.versionValue}</span>
      </div>
      <ul className="set-list">
        {s.about.items.map((it) => (
          <LinkRow key={it.key} Icon={ABOUT_ICONS[it.key] || InfoIc} name={it.name} sub={it.sub} />
        ))}
      </ul>
    </>
  )
}
/* ---- screen ------------------------------------------------------------ */
export default function SettingsScreen() {
  const { t, lang, setLang } = useLang()
  const { isDark, toggle: toggleTheme } = useTheme()
  const s = t.settings
  const d = t.dash
  const [section, setSection] = useState('general')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [toggles, setToggles] = useState({
    darkMode: false, autoLocation: true, sound: true,
    push: true, booking: true, chat: true, promo: false, email: false,
    twoFactor: false, biometric: true,
  })
  const [distance, setDistance] = useState('km')
  const savedPlaces = d.savedPlaces || []
  const flip = (k) => setToggles((prev) => ({ ...prev, [k]: !prev[k] }))
  const open = (key) => { setSection(key); setMobileOpen(true) }
  const panel = s[section] || s.general

  return (
    <div className={`set${mobileOpen ? ' set--detail' : ''}`}>
      <header className="set-head">
        <h1>{s.title}</h1>
        <p>{s.sub}</p>
      </header>

      <div className="set-body">
        <nav className="set-nav">
          {s.nav.map((n) => {
            const Icon = NAV_ICONS[n.key] || SlidersIc
            return (
              <button
                key={n.key}
                className={`set-nav-item${section === n.key ? ' active' : ''}`}
                onClick={() => open(n.key)}
              >
                <span className="set-nav-ic"><Icon /></span>
                <span className="set-row-text">
                  <span className="set-nav-name">{n.name}</span>
                  <span className="set-nav-sub">{n.sub}</span>
                </span>
                <span className="set-nav-chev"><Chevron /></span>
              </button>
            )
          })}
          <button className="set-logout"><LogoutIc /> {s.logout}</button>
        </nav>

        <section className="set-detail">
          <div className="set-detail-head">
            <button className="set-back" onClick={() => setMobileOpen(false)} aria-label={s.back}><BackIc /></button>
            <div className="set-detail-title">
              <h2>{panel.title}</h2>
              <p>{panel.sub}</p>
            </div>
          </div>
          <div className="set-panel">
            {section === 'general' ? (
              <GeneralPanel s={s} toggles={toggles} flip={flip} distance={distance} setDistance={setDistance} isDark={isDark} toggleTheme={toggleTheme} />
            ) : section === 'notifications' ? (
              <NotificationsPanel s={s} toggles={toggles} flip={flip} />
            ) : section === 'privacy' ? (
              <PrivacyPanel s={s} toggles={toggles} flip={flip} />
            ) : section === 'addresses' ? (
              <AddressesPanel s={s} savedPlaces={savedPlaces} />
            ) : section === 'payment' ? (
              <PaymentPanel s={s} />
            ) : section === 'language' ? (
              <LanguagePanel s={s} lang={lang} setLang={setLang} />
            ) : section === 'help' ? (
              <HelpPanel s={s} />
            ) : (
              <AboutPanel s={s} brand={brand} />
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
