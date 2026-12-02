import { useCallback, useEffect, useRef, useState } from 'react'
import * as api from './api.js'
import AdminLoginForm from './components/admin/auth/AdminLoginForm.jsx'
import AdminShell from './components/admin/layout/AdminShell.jsx'
import { requestNavigation } from './navigation.js'
import SplashScreen from './SplashScreen.jsx'
import { useCopy } from './Ui.jsx'
import { adminRoute } from './routes.js'
import { resolveSection, sectionPath } from './components/admin/layout/adminNav.js'

const currentSection = () => sectionPath(resolveSection(adminRoute(location)))
const sectionUrl = section => `/admin${section ? '/'+section : ''}${location.search}`

export default function AdminPortal() {
  const copy = useCopy()
  const [status, setStatus] = useState('loading')
  const [user, setUser] = useState(null)
  const [section, setSection] = useState(currentSection)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState('')
  const attempt = useRef(0)

  const showLogin = useCallback((message = '') => {
    attempt.current += 1
    setUser(null)
    setNotice(message)
    setStatus('login')
  }, [])

  const restore = useCallback(async () => {
    const current = ++attempt.current
    if (!api.hasTokens()) return showLogin()
    setStatus('loading')
    try {
      const account = await api.getMe()
      if (current !== attempt.current) return
      if (account.role_key !== 'ADMIN') return showLogin('not-admin')
      setUser(account)
      setStatus('ready')
    } catch (failure) {
      if (current !== attempt.current) return
      setError(failure.status === 401 ? null : failure)
      showLogin()
    }
  }, [showLogin])

  useEffect(() => {
    const expired = () => showLogin('expired')
    const historyChanged = () => {
      const next = currentSection()
      history.replaceState(history.state, '', sectionUrl(next))
      setSection(next)
    }
    window.addEventListener('gw:session-expired', expired)
    window.addEventListener('gw:session-changed', restore)
    window.addEventListener('popstate', historyChanged)
    historyChanged()
    restore()
    return () => {
      attempt.current += 1
      window.removeEventListener('gw:session-expired', expired)
      window.removeEventListener('gw:session-changed', restore)
      window.removeEventListener('popstate', historyChanged)
    }
  }, [restore, showLogin])

  useEffect(() => {
    document.title = `${copy('Admin', 'ایڈمن')} | GharWork`
  })

  const signIn = async (username, password) => {
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      await api.adminSignIn(username, password)
      await restore()
    } catch (failure) {
      setError(failure)
    } finally {
      setBusy(false)
    }
  }

  const signOut = async () => {
    if (busy) return
    setBusy(true)
    try {
      await api.logout()
    } catch {
      api.clearTokens()
    } finally {
      setBusy(false)
      setError(null)
      history.replaceState(history.state, '', sectionUrl(''))
      setSection('')
      showLogin()
    }
  }

  if (status === 'loading') return <SplashScreen />
  if (status === 'login')
    return (
      <AdminLoginForm
        busy={busy}
        error={error}
        onSubmit={signIn}
        notice={
          notice === 'expired'
            ? copy('Your session has expired. Please sign in again.', 'آپ کا سیشن ختم ہو گیا۔ دوبارہ سائن ان کریں۔')
            : notice === 'not-admin'
              ? copy('This browser is signed in to a non-admin account. Signing in here replaces that session.', 'یہ براؤزر عام اکاؤنٹ سے سائن ان ہے۔ یہاں سائن ان کرنے سے وہ سیشن بدل جائے گا۔')
              : ''
        }
      />
    )
  return (
    <AdminShell
      user={user}
      section={section}
      signingOut={busy}
      onLogout={() => requestNavigation(signOut)}
      onNavigate={(next) =>
        requestNavigation(() => {
          if (next === section) return
          history.pushState(history.state, '', sectionUrl(next))
          setSection(next)
          window.scrollTo({ top: 0, behavior: 'instant' })
        })
      }
    />
  )
}
