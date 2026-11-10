import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useLang } from './i18n.jsx'
import { useTheme } from './theme.jsx'
import { PageHeading, PageSkeleton, useCopy } from './Ui.jsx'
import Icon from './Icons.jsx'
import { requestNavigation } from './navigation.js'
import { useChatWorkspace } from './chatModel.js'
import { PROPOSALS_ENABLED } from './config.js'

const Dashboard = lazy(() => import('./DashboardScreen.jsx'))
const Profile = lazy(() => import('./ProfilePage.jsx'))
const PublicWorker = lazy(() =>
  import('./ProfilePage.jsx').then((module) => ({
    default: module.PublicWorker,
  }))
)
const Admin = lazy(() => import('./AdminPage.jsx'))
const Jobs = lazy(() => import('./JobsScreen.jsx'))
const Proposals = lazy(() => import('./JobsScreen.jsx').then((module) => ({ default: module.MyProposals })))
const Bookings = lazy(() => import('./ConnectedBookings.jsx'))
const previewChat = import.meta.env.VITE_CHAT_MODE === 'preview'
const Messages = lazy(() => previewChat ? import('./ChatScreen.jsx') : import('./LiveChatScreen.jsx'))
const WorkerHome = lazy(() =>
  import('./WorkerScreens.jsx').then((module) => ({
    default: module.WorkerHome,
  }))
)
const WorkerServices = lazy(() =>
  import('./WorkerScreens.jsx').then((module) => ({
    default: module.WorkerServices,
  }))
)
const WorkerVerification = lazy(() =>
  import('./WorkerScreens.jsx').then((module) => ({
    default: module.WorkerVerification,
  }))
)
const normalizeTab = (value, role) => {
  if (value === 'messages') return ['CUSTOMER', 'WORKER'].includes(role) ? value : 'home'
  if (/^jobs(?:\/(?:[1-9]\d*|new(?:\/[1-9]\d*)?))?$/.test(value)) return ['CUSTOMER', 'WORKER', 'ADMIN'].includes(role) ? value : 'home'
  if (/^bookings(?:\/[1-9]\d*)?$/.test(value)) return role ? value : 'home'
  if (value === 'proposals') return PROPOSALS_ENABLED && role === 'WORKER' ? value : 'home'
  if (['services', 'verification', 'contact'].includes(value))
    return role === 'WORKER' ? value : 'home'
  return ['home', 'account', 'settings', 'admin'].includes(value) ||
    /^worker\/[1-9]\d*$/.test(value)
    ? value
    : 'home'
}

export default function AppScreen({
  user,
  profile,
  onProfile,
  onUser,
  onDeleted,
  onLogout,
  signingOut,
  onSignIn,
}) {
  const copy = useCopy()
  const { lang, toggle: toggleLanguage } = useLang()
  const { isDark, toggle: toggleTheme } = useTheme()
  const [tab, setTab] = useState(() =>
    normalizeTab(location.hash.slice(1), user?.role_key)
  )
  const [online, setOnline] = useState(navigator.onLine)
  const content = useRef(null)
  const activeTab = useRef(tab)
  const historyPosition = useRef(
    Number.isInteger(history.state?.gwPosition) ? history.state.gwPosition : 0
  )
  const rollback = useRef(null)
  const worker = user?.role_key === 'WORKER'
  const chat = useChatWorkspace(user, previewChat)
  const selectedTab = tab === 'contact' ? 'account' : tab.split('/')[0]
  const name =
    [
      profile?.first_name ?? user?.first_name,
      profile?.last_name ?? user?.last_name,
    ]
      .filter(Boolean)
      .join(' ') ||
    copy(user ? 'My account' : 'Guest', user ? 'میرا اکاؤنٹ' : 'مہمان')
  const items = [
    { key: 'home', label: copy('Overview', 'جائزہ'), icon: 'home' },
    ...(user ? [
      { key: 'jobs', label: worker ? copy('Find jobs', 'کام تلاش کریں') : user.role_key === 'ADMIN' ? copy('All jobs', 'تمام کام') : copy('My jobs', 'میرے کام'), icon: 'tool' },
      { key: 'bookings', label: copy('Bookings', 'بکنگ'), icon: 'calendar' },
      ...(['CUSTOMER', 'WORKER'].includes(user.role_key) ? [{ key: 'messages', label: copy('Messages', 'پیغامات'), icon: 'chat' }] : []),
      ...(PROPOSALS_ENABLED && worker ? [{ key: 'proposals', label: copy('Proposals', 'تجاویز'), icon: 'bookmark' }] : []),
    ] : []),
    ...(worker
      ? [
          {
            key: 'services',
            label: copy('Services & pricing', 'سروسز اور قیمت'),
            mobileLabel: copy('Services', 'سروسز'),
            icon: 'tool',
          },
        ]
      : []),
    {
      key: 'account',
      label: worker
        ? copy('My profile', 'میرا پروفائل')
        : copy('My account', 'میرا اکاؤنٹ'),
      mobileLabel: worker ? copy('Profile', 'پروفائل') : undefined,
      icon: 'user',
    },
    ...(worker
      ? [
          {
            key: 'verification',
            label: copy('Verification', 'تصدیق'),
            icon: 'shield',
          },
        ]
      : []),
    ...(user?.role_key === 'ADMIN'
      ? [
          {
            key: 'admin',
            label: copy('Administration', 'انتظامیہ'),
            icon: 'shield',
          },
        ]
      : []),
    { key: 'settings', label: copy('Settings', 'ترتیبات'), icon: 'settings' },
  ]
  const title =
    (tab === 'contact'
      ? copy('Contact details', 'رابطے کی تفصیلات')
      : items.find((item) => item.key === selectedTab)?.label) ||
    copy('Worker profile', 'ورکر پروفائل')
  const commitTab = useCallback(
    (next, replace = false, position = historyPosition.current) => {
      const target = normalizeTab(next, user?.role_key)
      const url = new URL(location.href)
      url.hash = target
      const push = !replace && location.hash !== url.hash
      const nextPosition = push ? historyPosition.current + 1 : position
      history[push ? 'pushState' : 'replaceState'](
        { ...history.state, gwPosition: nextPosition },
        '',
        url
      )
      historyPosition.current = nextPosition
      activeTab.current = target
      setTab(target)
    },
    [user?.role_key]
  )
  const navigate = (next) => {
    if (normalizeTab(next, user?.role_key) !== activeTab.current)
      requestNavigation(() => commitTab(next))
  }
  useEffect(() => {
    const hash = () => {
      const next = normalizeTab(location.hash.slice(1), user?.role_key)
      const position = Number.isInteger(history.state?.gwPosition)
        ? history.state.gwPosition
        : historyPosition.current + 1
      if (history.state?.gwPosition !== position)
        history.replaceState({ ...history.state, gwPosition: position }, '')
      if (rollback.current?.position === position) {
        const proceed = rollback.current.proceed
        rollback.current = null
        proceed?.()
        return
      }
      if (next === activeTab.current) {
        commitTab(next, true, position)
        return
      }
      const proceed = () => {
        if (rollback.current) {
          rollback.current.proceed = proceed
          return
        }
        if (history.state?.gwPosition !== position)
          history.go(position - historyPosition.current)
        else commitTab(next, true, position)
      }
      if (!requestNavigation(proceed)) {
        const offset = historyPosition.current - position
        if (offset) {
          rollback.current = { position: historyPosition.current }
          history.go(offset)
        } else {
          commitTab(activeTab.current, true)
        }
      }
    }
    const connection = () => setOnline(navigator.onLine)
    commitTab(normalizeTab(location.hash.slice(1), user?.role_key), true)
    window.addEventListener('hashchange', hash)
    window.addEventListener('online', connection)
    window.addEventListener('offline', connection)
    return () => {
      window.removeEventListener('hashchange', hash)
      window.removeEventListener('online', connection)
      window.removeEventListener('offline', connection)
    }
  }, [commitTab, user?.role_key])
  useEffect(() => {
    document.title = `${title} | GharWork`
    content.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [tab, title])
  const navButton = (item) => (
    <button
      key={item.key}
      className={`gw-nav-item${selectedTab === item.key ? ' active' : ''}`}
      aria-current={selectedTab === item.key ? 'page' : undefined}
      onClick={() => navigate(item.key)}
    >
      <Icon name={item.icon} />
      <span>{item.label}</span>
    </button>
  )
  return (
    <div
      className={`gw-shell gw-connected-shell${worker ? ' gw-worker-shell' : ''}${tab === 'messages' ? ' gw-messages-shell' : ''}`}
    >
      <a
        className="gw-skip"
        href="#workspace-content"
        onClick={(event) => {
          event.preventDefault()
          content.current?.focus()
        }}
      >
        {copy('Skip to content', 'مواد پر جائیں')}
      </a>
      <aside className="gw-sidebar">
        <button
          className="gw-brand"
          onClick={() => navigate('home')}
          aria-label="GharWork home"
        >
          <span className="gw-brand-mark">
            <Icon name="home" size={24} />
          </span>
          <span>
            ghar<span>work</span>
            <i />
          </span>
        </button>
        <div className="gw-api-sidebar-label">
          {worker
            ? copy('WORKER WORKSPACE', 'ورکر کی ورک اسپیس')
            : copy('YOUR WORKSPACE', 'آپ کی ورک اسپیس')}
        </div>
        <nav
          className="gw-api-sidebar-nav"
          aria-label={copy('Main navigation', 'مرکزی نیویگیشن')}
        >
          {items.map(navButton)}
        </nav>
        <div className="gw-api-sidebar-note">
          <Icon name="shield" />
          <strong>
            {copy('Your account. Connected.', 'آپ کا اکاؤنٹ۔ منسلک۔')}
          </strong>
          <p>
            {PROPOSALS_ENABLED
              ? copy(
                  'Your jobs, proposals and bookings, all in one place.',
                  'آپ کے کام، تجاویز اور بکنگ ایک ہی جگہ۔'
                )
              : copy(
                  'Your jobs and bookings, all in one place.',
                  'آپ کے کام اور بکنگ ایک ہی جگہ۔'
                )}
          </p>
          <span className="gw-api-badge">
            {copy('Development environment', 'ڈیولپمنٹ ماحول')}
          </span>
        </div>
        <button
          className="gw-sidebar-profile"
          onClick={() => navigate('account')}
        >
          <span className="gw-avatar">{name.slice(0, 2).toUpperCase()}</span>
          <span>
            <strong>{name}</strong>
            <small>
              {user?.role_display_name ||
                copy('Browsing as a guest', 'مہمان کے طور پر دیکھ رہے ہیں')}
            </small>
          </span>
          <Icon name="chevron" size={15} />
        </button>
      </aside>
      <div className="gw-workspace">
        <header className="gw-topbar">
          <strong className="gw-api-top-title">{title}</strong>
          <div className="gw-header-tools">
            {profile?.formatted_address && (
              <span className="gw-location-button">
                <Icon name="pin" size={16} />
                <span>{profile.formatted_address}</span>
              </span>
            )}
            <button
              className="gw-icon-button"
              aria-label={copy('Change theme', 'تھیم تبدیل کریں')}
              onClick={toggleTheme}
            >
              <Icon name={isDark ? 'sun' : 'moon'} />
            </button>
            <button className="gw-welcome-language" onClick={toggleLanguage}>
              {lang === 'en' ? 'اردو' : 'English'}
            </button>
            <button
              className="gw-button gw-secondary"
              onClick={() => requestNavigation(user ? onLogout : onSignIn)}
              disabled={signingOut}
            >
              {signingOut && <span className="gw-spinner" />}
              {copy(
                user ? 'Sign out' : 'Sign in',
                user ? 'سائن آؤٹ' : 'سائن ان'
              )}
            </button>
          </div>
        </header>
        {!online && (
          <div className="gw-offline" role="status">
            <Icon name="wifi" size={16} />
            {copy(
              'You are offline. Reconnect to load or save account data.',
              'آپ آف لائن ہیں۔ اکاؤنٹ لوڈ یا محفوظ کرنے کے لیے انٹرنیٹ جوڑیں۔'
            )}
          </div>
        )}
        <main
          id="workspace-content"
          className="gw-content"
          ref={content}
          tabIndex={-1}
        >
          <div className="gw-page-enter" key={tab}>
            <Suspense fallback={<PageSkeleton />}>
              {tab === 'home' && !worker && (
                <Dashboard
                  user={user}
                  profile={profile}
                  onAccount={() => (user ? navigate('account') : onSignIn())}
                  onPost={(id) => user?.role_key === 'CUSTOMER' ? navigate(id ? `jobs/new/${id}` : 'jobs/new') : user ? navigate('jobs') : onSignIn()}
                />
              )}
              {tab === 'home' && worker && (
                <WorkerHome
                  user={user}
                  profile={profile}
                  onNavigate={navigate}
                />
              )}
              {tab === 'services' && worker && (
                <WorkerServices
                  user={user}
                  profile={profile}
                  onProfile={onProfile}
                  onNavigate={navigate}
                  onMissing={onDeleted}
                />
              )}
              {tab === 'verification' && worker && (
                <WorkerVerification
                  user={user}
                  profile={profile}
                  onProfile={onProfile}
                  onMissing={onDeleted}
                  onNavigate={navigate}
                />
              )}
              {(tab === 'account' || tab === 'contact') && (
                <Profile
                  user={user}
                  profile={profile}
                  onProfile={onProfile}
                  onUser={onUser}
                  onDeleted={onDeleted}
                  onSignIn={onSignIn}
                  focusPhone={tab === 'contact'}
                />
              )}
              {tab === 'admin' && <Admin user={user} />}
              {selectedTab === 'jobs' && user && <Jobs user={user} profile={profile} onProfile={onProfile} onNavigate={navigate} id={/^jobs\/[1-9]\d*$/.test(tab) ? tab.split('/')[1] : undefined} create={tab.startsWith('jobs/new')} categoryId={tab.split('/')[2]} />}
              {PROPOSALS_ENABLED && tab === 'proposals' && worker && <Proposals />}
              {tab === 'messages' && ['CUSTOMER', 'WORKER'].includes(user?.role_key) && <Messages user={user} profile={profile} {...chat} />}
              {selectedTab === 'bookings' && user && <Bookings user={user} onProfile={onProfile} onNavigate={navigate} id={tab.split('/')[1]} />}
              {tab.startsWith('worker/') && (
                <PublicWorker
                  id={tab.split('/')[1]}
                  onBack={() => navigate('home')}
                />
              )}
              {tab === 'settings' && (
                <>
                  <PageHeading
                    eyebrow={copy('MAKE IT YOURS', 'اپنی پسند بنائیں')}
                    title={copy(
                      'A space that suits you.',
                      'آپ کی پسند کی جگہ۔'
                    )}
                    description={copy(
                      'Display preferences stay on this device.',
                      'نمائش کی ترجیحات اس ڈیوائس پر محفوظ ہوتی ہیں۔'
                    )}
                  />
                  <div className="gw-panel gw-padded-panel gw-api-stack">
                    <div className="gw-api-section-head">
                      <div>
                        <h2>{copy('Appearance', 'ظاہری انداز')}</h2>
                        <p className="gw-api-muted">
                          {copy(
                            isDark ? 'Dark theme' : 'Light theme',
                            isDark ? 'ڈارک تھیم' : 'لائٹ تھیم'
                          )}
                        </p>
                      </div>
                      <button
                        className="gw-button gw-secondary"
                        onClick={toggleTheme}
                      >
                        {copy('Change theme', 'تھیم تبدیل کریں')}
                      </button>
                    </div>
                    <div className="gw-api-section-head">
                      <div>
                        <h2>{copy('Language', 'زبان')}</h2>
                        <p className="gw-api-muted">
                          {lang === 'en' ? 'English' : 'اردو'}
                        </p>
                      </div>
                      <button
                        className="gw-button gw-secondary"
                        onClick={toggleLanguage}
                      >
                        {lang === 'en' ? 'اردو' : 'English'}
                      </button>
                    </div>
                    <div className="gw-notice">
                      <Icon name="info" />
                      <p>
                        {copy(
                          'Manage your account and follow jobs and bookings in your workspace.',
                          'اپنے اکاؤنٹ، کام اور بکنگ کا انتظام اپنی ورک اسپیس میں کریں۔'
                        )}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </Suspense>
          </div>
          <footer className="gw-workspace-footer">
            <span>
              GharWork /{' '}
              {copy('A little help. A better home.', 'تھوڑی مدد، بہتر گھر۔')}
            </span>
            <span>{copy('Develop environment', 'ڈیولپ ماحول')}</span>
          </footer>
        </main>
      </div>
      <nav
        className="gw-mobile-nav"
        aria-label={copy('Mobile navigation', 'موبائل نیویگیشن')}
      >
        {items.map((item) => (
          <button
            key={item.key}
            className={selectedTab === item.key ? 'active' : ''}
            aria-current={selectedTab === item.key ? 'page' : undefined}
            onClick={() => navigate(item.key)}
          >
            <Icon name={item.icon} size={20} />
            <span>{item.mobileLabel || item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
