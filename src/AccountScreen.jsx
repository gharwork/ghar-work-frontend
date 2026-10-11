import { useLang } from './i18n.jsx'

/* ---- icons ------------------------------------------------------------- */
function BellIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6zM10 20a2 2 0 0 0 4 0" />
    </svg>
  )
}
function GearIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 3v2.5M12 18.5V21M4.2 7l2.2 1.3M17.6 15.7l2.2 1.3M4.2 17l2.2-1.3M17.6 8.3L19.8 7" />
    </svg>
  )
}
function EditIc() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20h4L18.5 9.5a2 2 0 0 0-2.8-2.8L5 17.2V20z" />
      <path d="M14 6.5l3.5 3.5" />
    </svg>
  )
}
function CameraIc() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 8h3l1.5-2h7L17 8h3v11H4z" />
      <circle cx="12" cy="13" r="3.2" />
    </svg>
  )
}
function VerifiedIc() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" stroke="none" aria-hidden="true">
      <path d="M12 2l2.3 1.7 2.8-.3 1 2.7 2.4 1.5-.7 2.8.7 2.8-2.4 1.5-1 2.7-2.8-.3L12 22l-2.3-1.7-2.8.3-1-2.7L3.5 16.3l.7-2.8-.7-2.8 2.4-1.5 1-2.7 2.8.3L12 2z" />
      <path d="M8.5 12l2.2 2.2 4.3-4.4" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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
function CalendarIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="5" width="16" height="16" rx="2.5" />
      <path d="M8 3v4M16 3v4M4 10h16" />
    </svg>
  )
}
function CheckCircleIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12l2.5 2.5L16 9" />
    </svg>
  )
}
function ClockIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  )
}
function StarIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" stroke="none" aria-hidden="true">
      <path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.2l1-5.8L3.5 9.2l5.9-.9L12 3z" />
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
function HeartIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20s-7-4.6-9.2-9C1.4 8 3 4.8 6.2 4.8c2 0 3.2 1.2 3.8 2.2.6-1 1.8-2.2 3.8-2.2 3.2 0 4.8 3.2 3.4 6.2C19 15.4 12 20 12 20z" />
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
function UsersIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.2 2.7-5 6-5s6 1.8 6 5" />
      <path d="M16 5.2a3.2 3.2 0 0 1 0 5.6M17 15c2.5.4 4 2.1 4 5" />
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
function LogoutIc() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
      <path d="M10 8l-4 4 4 4M6 12h10" />
    </svg>
  )
}
function UserIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="3.4" />
      <path d="M5 20c0-3.4 3-5.5 7-5.5s7 2.1 7 5.5" />
    </svg>
  )
}
function PhoneIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 4h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A14 14 0 0 1 3 6a2 2 0 0 1 2-2z" />
    </svg>
  )
}
function MailIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M4 7l8 6 8-6" />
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
function PlusIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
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
function Mastercard() {
  return (
    <svg viewBox="0 0 36 24" width="34" height="22" aria-hidden="true">
      <rect width="36" height="24" rx="4" fill="#f7f7fb" />
      <circle cx="15" cy="12" r="6.5" fill="#eb001b" />
      <circle cx="21" cy="12" r="6.5" fill="#f79e1b" fillOpacity="0.9" />
    </svg>
  )
}

const STAT_ICONS = { bookings: CalendarIc, completed: CheckCircleIc, ongoing: ClockIc, rating: StarIc }
const MENU_ICONS = {
  bookings: CalendarIc,
  addresses: PinIc,
  payment: CardIc,
  favorites: HeartIc,
  notifications: BellIc,
  help: HeadsetIc,
  refer: UsersIc,
  terms: ShieldIc,
}

const AVATAR = 'https://i.pravatar.cc/160?img=68'

function initials(name) {
  const clean = (name || '').trim()
  if (!clean) return 'U'
  return clean.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
}
function hideImg(e) {
  e.currentTarget.style.display = 'none'
}
export default function AccountScreen({ userName, onOpenSettings, onOpenNotifications, onLogout }) {
  const { t } = useLang()
  const a = t.acct
  const d = t.dash
  const name = (userName || '').trim() || 'Salman Khan'
  const savedPlaces = d.savedPlaces || []

  return (
    <div className="acct">
      <header className="acct-head">
        <div className="acct-head-text">
          <h1>{a.title}</h1>
          <p>{a.sub}</p>
        </div>
        <div className="acct-head-actions">
          <button className="acct-icon-btn" aria-label="Notifications" onClick={onOpenNotifications}>
            <BellIc />
            <span className="acct-dot" />
          </button>
          <button className="acct-icon-btn" aria-label="Settings" onClick={onOpenSettings}><GearIc /></button>
        </div>
        <button className="acct-edit-btn"><EditIc /> {a.editProfile}</button>
      </header>

      <section className="acct-profile">
        <div className="acct-profile-main">
          <span className="acct-avatar">
            <span className="acct-avatar-fallback">{initials(name)}</span>
            <img src={AVATAR} alt="" onError={hideImg} />
            <button className="acct-avatar-cam" aria-label="Change photo"><CameraIc /></button>
          </span>
          <div className="acct-profile-info">
            <span className="acct-name">
              {name}
              <span className="acct-name-badge"><VerifiedIc /></span>
            </span>
            <span className="acct-line"><PhoneIc /> {a.phone}</span>
            <span className="acct-line"><PinIc /> {a.location}</span>
            <span className="acct-verified"><VerifiedIc /> {a.verified}</span>
          </div>
          <span className="acct-profile-chev"><Chevron /></span>
        </div>
        <ul className="acct-stats">
          {a.stats.map((s) => {
            const Icon = STAT_ICONS[s.key] || CalendarIc
            return (
              <li key={s.key} className={`acct-stat acct-stat-${s.key}`}>
                <span className="acct-stat-ic"><Icon /></span>
                <span className="acct-stat-val">{s.value}</span>
                <span className="acct-stat-label">{s.label}</span>
              </li>
            )
          })}
        </ul>
      </section>

      <div className="acct-cols">
        <section className="acct-card acct-settings">
          <div className="acct-card-head">
            <h3>{a.settingsTitle}</h3>
            <p>{a.settingsSub}</p>
          </div>
          <ul className="acct-menu">
            {a.menu.map((m) => {
              const Icon = MENU_ICONS[m.key] || CalendarIc
              return (
                <li key={m.key}>
                  <button className="acct-menu-item">
                    <span className="acct-menu-ic"><Icon /></span>
                    <span className="acct-menu-text">
                      <span className="acct-menu-name">{m.name}</span>
                      <span className="acct-menu-sub">{m.sub}</span>
                    </span>
                    <span className="acct-menu-chev"><Chevron /></span>
                  </button>
                </li>
              )
            })}
          </ul>
          <button className="acct-logout" onClick={onLogout}><LogoutIc /> {a.logout}</button>
        </section>

        <div className="acct-side">
          <section className="acct-card">
            <div className="acct-card-head acct-card-head-row">
              <h3>{a.personalTitle}</h3>
              <button className="acct-link"><EditIc /> {a.edit}</button>
            </div>
            <ul className="acct-info">
              <li>
                <span className="acct-info-ic"><UserIc /></span>
                <span className="acct-info-label">{a.fullNameLabel}</span>
                <span className="acct-info-val">{name}</span>
              </li>
              <li>
                <span className="acct-info-ic"><PhoneIc /></span>
                <span className="acct-info-label">{a.phoneLabel}</span>
                <span className="acct-info-val">{a.phone}</span>
              </li>
              <li>
                <span className="acct-info-ic"><MailIc /></span>
                <span className="acct-info-label">{a.emailLabel}</span>
                <span className="acct-info-val">{a.email}</span>
              </li>
              <li>
                <span className="acct-info-ic"><PinIc /></span>
                <span className="acct-info-label">{a.locationLabel}</span>
                <span className="acct-info-val">{a.location}</span>
              </li>
            </ul>
          </section>
          <section className="acct-card">
            <div className="acct-card-head acct-card-head-row">
              <div>
                <h3>{a.paymentTitle}</h3>
                <p>{a.paymentSub}</p>
              </div>
              <button className="acct-link">{a.viewAll} ›</button>
            </div>
            <div className="acct-pay">
              <span className="acct-pay-brand"><Mastercard /></span>
              <span className="acct-pay-text">
                <span className="acct-pay-num">{a.cardNumber}</span>
                <span className="acct-pay-exp">{a.cardExpires}</span>
              </span>
              <button className="acct-pay-more" aria-label="More"><DotsIc /></button>
            </div>
            <button className="acct-add">
              <span className="acct-add-ic"><PlusIc /></span> {a.addPayment}
            </button>
          </section>

          <section className="acct-card">
            <div className="acct-card-head acct-card-head-row">
              <div>
                <h3>{a.addressesTitle}</h3>
                <p>{a.addressesSub}</p>
              </div>
              <button className="acct-link">{a.viewAll} ›</button>
            </div>
            <ul className="acct-addr">
              {savedPlaces.map((p, i) => (
                <li key={i}>
                  <span className="acct-addr-ic">{i === 0 ? <HomeIc /> : <BriefcaseIc />}</span>
                  <span className="acct-addr-text">
                    <span className="acct-addr-name">{p.name}</span>
                    <span className="acct-addr-detail">{p.detail}</span>
                  </span>
                  <button className="acct-addr-more" aria-label="More"><DotsIc /></button>
                </li>
              ))}
            </ul>
            <button className="acct-add">
              <span className="acct-add-ic"><PlusIc /></span> {a.addAddress}
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}
