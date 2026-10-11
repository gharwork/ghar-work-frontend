import { useState } from 'react'
import { brand } from './brand.js'
import { useLang } from './i18n.jsx'
import DashboardHome from './DashboardScreen.jsx'
import AccountScreen from './AccountScreen.jsx'
import ChatScreen from './ChatScreen.jsx'
import BookingsScreen from './BookingsScreen.jsx'
import SettingsScreen from './SettingsScreen.jsx'
import NotificationsScreen from './NotificationsScreen.jsx'

/* ---- nav icons --------------------------------------------------------- */
function HomeIc() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 11l8-7 8 7M6 10v9h12v-9" />
    </svg>
  )
}
function BookingIc() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="5" width="16" height="16" rx="2.5" />
      <path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 3.5-3.5" />
    </svg>
  )
}
function ChatIc() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5h16v11H8l-4 4V5z" />
    </svg>
  )
}
function AccountIc() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.5 20c0-3.6 3.2-6 7.5-6s7.5 2.4 7.5 6" />
    </svg>
  )
}

/* ---- top-bar / sidebar icons ------------------------------------------ */
function PinIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.6" />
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
function UserIc() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="3.4" />
      <path d="M5 20c0-3.4 3-5.5 7-5.5s7 2.1 7 5.5" />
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
function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  )
}
function GearIc() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 3v2.5M12 18.5V21M4.2 7l2.2 1.3M17.6 15.7l2.2 1.3M4.2 17l2.2-1.3M17.6 8.3L19.8 7" />
    </svg>
  )
}
function ComingSoon({ title, sub }) {
  return (
    <div className="dash-soon">
      <div className="dash-soon-ic">🚧</div>
      <h2>{title}</h2>
      <p>{sub}</p>
    </div>
  )
}

function initials(name) {
  const clean = (name || '').trim()
  if (!clean) return 'U'
  return clean.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
}

export default function AppScreen({ city, userName, onLogout }) {
  const { t } = useLang()
  const [tab, setTab] = useState('home')
  const d = t.dash
  const nav = d.nav
  const displayName = (userName || '').trim() || 'Guest'

  // Only the four core tabs (matches the mobile bottom bar).
  const items = [
    { key: 'home', label: nav.home, Icon: HomeIc },
    { key: 'bookings', label: nav.bookings, Icon: BookingIc },
    { key: 'chat', label: nav.chat, Icon: ChatIc, badge: d.chatBadge },
    { key: 'account', label: nav.account, Icon: AccountIc },
  ]

  const soonTitle = { bookings: nav.bookings, chat: nav.chat, account: nav.account }[tab]

  return (
    <div className="app-shell">
      <aside className="app-side">
        <div className="app-side-brand">
          <img src={brand.logo} alt="" className="app-side-logo" />
          <span className="app-side-name">{brand.name}</span>
        </div>
        <nav className="app-side-nav">
          {items.map(({ key, label, Icon, badge }) => (
            <button
              key={key}
              className={`app-nav-item${tab === key ? ' active' : ''}`}
              onClick={() => setTab(key)}
            >
              <Icon />
              <span>{label}</span>
              {badge ? <span className="app-nav-badge">{badge}</span> : null}
            </button>
          ))}
          <button
            className={`app-nav-item${tab === 'notifications' ? ' active' : ''}`}
            onClick={() => setTab('notifications')}
          >
            <BellIc />
            <span>{t.notifs.title}</span>
          </button>
          <button
            className={`app-nav-item${tab === 'settings' ? ' active' : ''}`}
            onClick={() => setTab('settings')}
          >
            <GearIc />
            <span>{t.settings.title}</span>
          </button>
        </nav>

        <div className="app-side-foot">
          <button className="app-side-verified">
            <span className="app-side-verified-ic"><ShieldIc /></span>
            <span className="app-side-verified-text">
              <span className="app-side-verified-title">{d.verifiedTitle}</span>
              <span className="app-side-verified-sub">{d.verifiedSub}</span>
            </span>
            <Chevron />
          </button>
          <div className="app-side-promo">
            <div className="app-side-promo-text">
              <p>{d.customTitle}</p>
              <button className="app-side-promo-btn">{d.customCta} →</button>
            </div>
            <span className="app-side-promo-ic" aria-hidden="true">🏡</span>
          </div>
        </div>
      </aside>

      <main className={`app-main${tab === 'chat' ? ' app-main--full' : ''}${tab === 'bookings' ? ' app-main--bookings' : ''}${tab === 'account' ? ' app-main--acct' : ''}${tab === 'settings' ? ' app-main--settings' : ''}${tab === 'notifications' ? ' app-main--notifs' : ''}`}>
        <header className="app-topbar">
          <button className="app-topbar-loc">
            <span className="app-topbar-loc-ic"><PinIc /></span>
            <span className="app-topbar-loc-text">
              <span className="app-topbar-city">{city?.name || 'Lahore'} <Chevron /></span>
              <span className="app-topbar-sub">{city?.region || 'Punjab'} · {d.changeLocation}</span>
            </span>
          </button>
          <div className="app-topbar-right">
            <button className="app-topbar-bell" aria-label="Notifications" onClick={() => setTab('notifications')}>
              <BellIc />
              <span className="app-topbar-dot" />
            </button>
            <button className="app-topbar-acc">
              <span className="app-topbar-av">{initials(displayName)}</span>
              <span className="app-topbar-accname">{displayName}</span>
              <Chevron />
            </button>
          </div>
        </header>

        <div className="app-main-inner">
          {tab === 'home' ? (
            <DashboardHome city={city} onOpenNotifications={() => setTab('notifications')} />
          ) : tab === 'account' ? (
            <AccountScreen userName={userName} onOpenSettings={() => setTab('settings')} onOpenNotifications={() => setTab('notifications')} onLogout={onLogout} />
          ) : tab === 'chat' ? (
            <ChatScreen />
          ) : tab === 'bookings' ? (
            <BookingsScreen />
          ) : tab === 'settings' ? (
            <SettingsScreen />
          ) : tab === 'notifications' ? (
            <NotificationsScreen />
          ) : (
            <ComingSoon title={soonTitle} sub={d.soonSub} />
          )}
        </div>
      </main>

      <nav className="app-tabbar">
        {items.map(({ key, label, Icon }) => (
          <button
            key={key}
            className={`app-tab${tab === key ? ' active' : ''}`}
            onClick={() => setTab(key)}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

