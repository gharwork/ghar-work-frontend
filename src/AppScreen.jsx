import { BadgeCheck, BriefcaseBusiness, CalendarCheck, Ellipsis, House, MessagesSquare, Settings, UserRound, Wrench } from 'lucide-react'
import BrandMark from './BrandMark.jsx'
import JobAlerts from './components/worker/JobAlerts.jsx'
import { getMe } from './api.js'
import ChatLoading from './components/chat/ChatLoading.jsx'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useLang } from './i18n.jsx'
import { useTheme } from './theme.jsx'
import { Modal, PageHeading, PageSkeleton, useCopy } from './Ui.jsx'
import Icon from './Icons.jsx'
import { requestNavigation } from './navigation.js'
import { useChatWorkspace } from './chatModel.js'
import { useChatDevice } from './useChatDevice.js'
import {
  navItems,
  normalizeTab,
  selectedSection,
  workspaceLabel,
} from './components/layout/navigation.js'
import { useNewJobCount } from './components/worker/newJobs.js'

const navIcons = { home: House, jobs: BriefcaseBusiness, services: Wrench, bookings: CalendarCheck,
  messages: MessagesSquare, verification: BadgeCheck, account: UserRound, settings: Settings }

function NavIcon({ item }) {
  const Glyph = navIcons[item.key]
  return <Glyph size={20} strokeWidth={1.8} aria-hidden="true" />
}

const Profile = lazy(() => import('./ProfilePage.jsx'))
const Jobs = lazy(() => import('./JobsScreen.jsx'))
const Bookings = lazy(() => import('./ConnectedBookings.jsx'))
const previewChat = import.meta.env.VITE_CHAT_MODE === 'preview'
const Messages = lazy(() => previewChat ? import('./ChatScreen.jsx') : import('./LiveChatScreen.jsx'))
const WorkerVerification = lazy(() =>
  import('./WorkerScreens.jsx').then((module) => ({
    default: module.WorkerVerification,
  }))
)
const CustomerHome = lazy(() => import('./components/market/CustomerHome.jsx'))
const CategoryPage = lazy(() => import('./components/market/CategoryPage.jsx'))
const WorkerProfilePage = lazy(() => import('./components/market/WorkerProfilePage.jsx'))
const WorkerDashboard = lazy(() => import('./components/worker/WorkerDashboard.jsx'))
const MyServicesPage = lazy(() => import('./components/worker/MyServicesPage.jsx'))
const JobMarketPage = lazy(() => import('./components/worker/JobMarketPage.jsx'))
const JobMarketDetail = lazy(() => import('./components/worker/JobMarketDetail.jsx'))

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
  const { isDark, toggle: toggleTheme, colors } = useTheme()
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
  const canPost = user?.role_key === 'CUSTOMER' && user.can_post_jobs === true
  useEffect(() => {
    if (user?.role_key !== 'CUSTOMER') return
    let mounted = true
    let pending = false
    const refresh = async () => {
      if (pending || document.hidden) return
      pending = true
      try {
        const next = await getMe()
        if (mounted && next.id === user.id) onUser(current =>
          current?.id === next.id && current.can_post_jobs !== next.can_post_jobs
            ? { ...current, can_post_jobs: next.can_post_jobs } : current)
      } catch {} finally { pending = false }
    }
    const timer = setInterval(refresh, 15000)
    window.addEventListener('focus', refresh)
    return () => { mounted = false; clearInterval(timer); window.removeEventListener('focus', refresh) }
  }, [user?.id, user?.role_key, onUser])
  const chat = useChatWorkspace(user, previewChat)
  const chatDevice = useChatDevice(!previewChat && ['CUSTOMER', 'WORKER'].includes(user?.role_key) ? user.id : null)
  const selectedTab = selectedSection(tab)
  useEffect(() => {
    if (selectedTab !== 'messages') return
    const root = document.getElementById('root')
    const viewport = window.visualViewport
    const resize = () => {
      // Some mobile keyboards shrink only the visual viewport. Preserve pinch zoom.
      const height = viewport && viewport.scale === 1 ? viewport.height : window.innerHeight
      root.style.setProperty('--gw-chat-height', height + 'px')
      root.toggleAttribute('data-short-chat', height < 520)
    }
    resize()
    viewport?.addEventListener('resize', resize)
    window.addEventListener('resize', resize)
    return () => {
      viewport?.removeEventListener('resize', resize)
      window.removeEventListener('resize', resize)
      root.style.removeProperty('--gw-chat-height')
      root.removeAttribute('data-short-chat')
    }
  }, [selectedTab])
  const newJobs = useNewJobCount(user)
  const name =
    [
      profile?.first_name ?? user?.first_name,
      profile?.last_name ?? user?.last_name,
    ]
      .filter(Boolean)
      .join(' ') ||
    copy(user ? 'My account' : 'Guest', user ? 'میرا اکاؤنٹ' : 'مہمان')
  const hidden = colors?.appearance?.[worker ? 'worker_hidden' : 'customer_hidden'] || []
  const items = navItems(user, copy, { jobs: newJobs }).filter(item => !hidden.includes(item.key))
  const [moreOpen, setMoreOpen] = useState(false)
  const visibleOnMobile = items.length > 5 ? items.slice(0, 4) : items
  const moreItems = items.slice(visibleOnMobile.length)
  const title =
    (tab === 'contact'
      ? copy('Contact details', 'رابطے کی تفصیلات')
      : items.find((item) => item.key === selectedTab)?.label) ||
    copy('GharWork', 'گھر ورک')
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
    setMoreOpen(false)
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
      <NavIcon item={item} />
      <span>{item.label}</span>
      {item.badge > 0 && <b>{item.badge > 99 ? '99+' : item.badge}</b>}
    </button>
  )
  return (
    <div
      className={`gw-shell gw-connected-shell${worker ? ' gw-worker-shell' : ''}${selectedTab === 'messages' ? ' gw-messages-shell' : ''}`}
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
          <BrandMark />
          <span>
            ghar<span>work</span>
            <i />
          </span>
        </button>
        <div className="gw-api-sidebar-label">
          {workspaceLabel(user, copy)}
        </div>
        <nav
          className="gw-api-sidebar-nav"
          aria-label={copy('Main navigation', 'مرکزی نیویگیشن')}
        >
          {items.map(navButton)}
        </nav>
        <button
          className="gw-sidebar-profile"
          onClick={() => navigate('account')}
        >
          <span className="gw-avatar">{name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()}</span>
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
            {worker && <JobAlerts user={user} profile={profile} onNavigate={navigate} />}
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
          <div className="gw-page-enter" key={selectedTab === 'messages' ? `messages-${user?.id}` : tab}>
            <Suspense fallback={selectedTab === 'messages' ? <ChatLoading /> : <PageSkeleton />}>
              {tab === 'home' && !worker && (
                <CustomerHome
                  canPost={canPost}
                  profile={profile}
                  onNavigate={(next) => (user ? navigate(next) : onSignIn())}
                />
              )}
              {tab === 'home' && worker && (
                <WorkerDashboard profile={profile} newJobs={newJobs} onNavigate={navigate} />
              )}
              {tab.startsWith('browse/') && (
                <CategoryPage categoryId={tab.split('/')[1]} profile={profile} canPost={canPost} onNavigate={navigate} />
              )}
              {tab === 'services' && worker && (
                <MyServicesPage profile={profile} onNavigate={navigate} />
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
              {tab === 'jobs' && worker && <JobMarketPage user={user} profile={profile} onNavigate={navigate} />}
              {selectedTab === 'jobs' && worker && tab !== 'jobs' && (
                <JobMarketDetail id={tab.split('/')[1]} profile={profile} onNavigate={navigate} />
              )}
              {selectedTab === 'jobs' && user && !worker && <Jobs user={user} profile={profile} onProfile={onProfile} onNavigate={navigate} id={/^jobs\/[1-9]\d*$/.test(tab) ? tab.split('/')[1] : undefined} create={tab.startsWith('jobs/new')} categoryId={tab.split('/')[2]} />}
              {selectedTab === 'messages' && ['CUSTOMER', 'WORKER'].includes(user?.role_key) && <Messages user={user} device={chatDevice} profile={profile} bookingId={tab.split('/')[1]} onNavigate={navigate} {...chat} />}
              {selectedTab === 'bookings' && user && <Bookings user={user} onProfile={onProfile} onNavigate={navigate} id={tab.split('/')[1]} />}
              {tab.startsWith('worker/') && (
                <WorkerProfilePage
                  id={tab.split('/')[1]}
                  user={user}
                  onNavigate={navigate}
                  onBack={() => (history.state?.gwPosition > 0 ? history.back() : navigate('home'))}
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
          </footer>
        </main>
      </div>
      <nav
        className="gw-mobile-nav"
        aria-label={copy('Mobile navigation', 'موبائل نیویگیشن')}
      >
        {visibleOnMobile.map((item) => (
          <button
            key={item.key}
            className={selectedTab === item.key ? 'active' : ''}
            aria-current={selectedTab === item.key ? 'page' : undefined}
            onClick={() => navigate(item.key)}
          >
            <NavIcon item={item} />
            <span>{item.mobileLabel || item.label}</span>
          </button>
        ))}
        {moreItems.length > 0 && <button type="button" aria-haspopup="dialog" aria-expanded={moreOpen}
          className={moreItems.some(item => selectedTab === item.key) ? 'active' : ''}
          onClick={() => setMoreOpen(true)}><Ellipsis size={20} aria-hidden="true" />
          <span>{copy('More', 'مزید')}</span></button>}
      </nav>
      {moreOpen && <Modal title={copy('More', 'مزید')} onClose={() => setMoreOpen(false)}>
        <nav className="gw-more-nav" aria-label={copy('More pages', 'مزید صفحات')}>{moreItems.map(navButton)}</nav>
      </Modal>}
    </div>
  )
}
