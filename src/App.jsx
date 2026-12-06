import { celebrate } from './components/fx/confetti.js'
import { useCallback, useEffect, useRef, useState } from 'react'
import SplashScreen from './SplashScreen.jsx'
import OnboardingScreen, { SIGNUP_ROLES } from './OnboardingScreen.jsx'
import PhoneScreen from './PhoneScreen.jsx'
import OtpScreen from './OtpScreen.jsx'
import ModeScreen from './ModeScreen.jsx'
import AuthLayout from './AuthLayout.jsx'
import AppScreen from './AppScreen.jsx'
import ProfileForm from './ProfileForm.jsx'
import { useCopy, useUi } from './Ui.jsx'
import * as api from './api.js'
import { turnOffJobPush } from './jobPush.js'
import { BookingSharingProvider } from './BookingLocation.jsx'
import { workspaceRoute } from './routes.js'

const SIGNUP_ROLE_KEY = 'gw_signup_role'
const ROLE_LABELS = { CUSTOMER: 'Customer', WORKER: 'Worker', ADMIN: 'Administrator' }
function storedSignupRole() {
  try {
    const value = sessionStorage.getItem(SIGNUP_ROLE_KEY) || ''
    return SIGNUP_ROLES.includes(value) ? value : ''
  } catch {
    return ''
  }
}

export default function App() {
  const copy = useCopy()
  // useCopy returns a new function each render; keep a ref so callbacks that
  // need translations do not have to list it as a dependency.
  const copyRef = useRef(copy)
  copyRef.current = copy
  const { notify } = useUi()
  const [screen, setScreen] = useState('loading')
  // Role picked on the signup screen before sign-in. Applied once the account
  // is loaded and found to have no role yet; otherwise ignored (roles are permanent).
  const [signupRole, setSignupRoleState] = useState(storedSignupRole)
  const signupRoleRef = useRef(signupRole)
  const setSignupRole = useCallback((role) => {
    const next = SIGNUP_ROLES.includes(role) ? role : ''
    signupRoleRef.current = next
    setSignupRoleState(next)
    try {
      if (next) sessionStorage.setItem(SIGNUP_ROLE_KEY, next)
      else sessionStorage.removeItem(SIGNUP_ROLE_KEY)
    } catch {}
  }, [])
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [phone, setPhone] = useState('')
  const [expires, setExpires] = useState(300)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const epoch = useRef(0)
  const signing = useRef(false)
  const signingOut = useRef(false)
  const homeAfterRestore = useRef(false)

  const enterApp = useCallback((home = false) => {
    if (home || homeAfterRestore.current)
      history.replaceState(history.state, '', `/home${location.search}`)
    homeAfterRestore.current = false
    setScreen('app')
  }, [])

  const restore = useCallback(async (signedInAccount = null) => {
    const attempt = ++epoch.current
    setScreen('loading')
    setError(null)
    try {
      let account = signedInAccount || await api.getMe()
      if (attempt !== epoch.current) return
      const wanted = signupRoleRef.current
      if (wanted) {
        if (!account.role_key) {
          // The signup screen already asked "Customer or Worker": apply it and
          // go straight to that role's profile form. Any failure falls back to
          // the in-app role screen so the user can choose manually.
          try {
            await api.setRole(wanted)
          } catch {}
          if (attempt !== epoch.current) return
          account = await api.getMe()
          if (attempt !== epoch.current) return
        } else if (account.role_key !== wanted) {
          notify(
            copyRef.current(
              `This account is already registered as ${ROLE_LABELS[account.role_key] || account.role_key}. Account roles are permanent.`,
              `یہ اکاؤنٹ پہلے سے ${ROLE_LABELS[account.role_key] || account.role_key} کے طور پر رجسٹرڈ ہے۔ اکاؤنٹ کا کردار مستقل ہے۔`
            ),
            'info'
          )
        }
        setSignupRole('')
      }
      setUser(account)
      setProfile(null)
      if (!account.role_key) {
        setScreen('role')
        return
      }
      if (account.role_key === 'ADMIN') {
        enterApp()
        return
      }
      try {
        const saved = await api.getProfile(account.role_key)
        if (attempt !== epoch.current) return
        setProfile(saved)
        if (!(saved.address_line?.trim() && saved.city?.trim()) && (saved.latitude == null || saved.longitude == null)) setScreen('profile')
        else enterApp()
      } catch (failure) {
        if (attempt !== epoch.current) return
        if (api.isMissingProfile(failure)) setScreen('profile')
        else throw failure
      }
    } catch (failure) {
      if (attempt !== epoch.current) return
      setError(failure)
      setScreen(failure.status === 401 ? 'login' : 'session-error')
    }
  }, [enterApp, notify, setSignupRole])

  useEffect(() => {
    const changed = () => {
      epoch.current += 1
      setUser(null)
      setProfile(null)
      homeAfterRestore.current = true
      if (api.hasTokens()) restore()
      else setScreen('login')
    }
    const expired = () => {
      epoch.current += 1
      setUser(null)
      setProfile(null)
      homeAfterRestore.current = false
      setError(new Error('Your session has expired. Please sign in again.'))
      setScreen('login')
    }
    const sessionOnly = () =>
      notify(
        'Browser storage is unavailable. This sign-in lasts only until you close or reload the page.',
        'info'
      )
    window.addEventListener('gw:session-expired', expired)
    window.addEventListener('gw:session-changed', changed)
    window.addEventListener('gw:session-only', sessionOnly)
    if (api.hasTokens()) restore()
    else setScreen(/^worker\/[1-9]\d*$/.test(workspaceRoute(location)) ? 'app' : 'login')
    return () => {
      epoch.current += 1
      window.removeEventListener('gw:session-expired', expired)
      window.removeEventListener('gw:session-changed', changed)
      window.removeEventListener('gw:session-only', sessionOnly)
    }
  }, [restore, notify])

  const signOut = async () => {
    if (signingOut.current) return
    signingOut.current = true
    epoch.current += 1
    setBusy(true)
    try {
      if (['CUSTOMER', 'WORKER'].includes(user?.role_key)) await turnOffJobPush(user.role_key).catch(() => {})
      await api.logout()
    } catch {
      notify(
        'You are signed out on this device.',
        'info'
      )
    } finally {
      signingOut.current = false
      setUser(null)
      setProfile(null)
      homeAfterRestore.current = false
      setSignupRole('')
      setError(null)
      setScreen('login')
      setBusy(false)
      history.replaceState(
        history.state,
        '',
        `/${location.search}`
      )
    }
  }
  const google = async (credential) => {
    if (signing.current || !credential || !signupRoleRef.current) return
    signing.current = true
    setBusy(true)
    setError(null)
    try {
      const { account } = await api.googleSignIn(credential, signupRoleRef.current)
      await restore(account)
    } catch (failure) {
      setError(failure)
    } finally {
      signing.current = false
      setBusy(false)
    }
  }
  if (screen === 'loading') return <SplashScreen />
  if (screen === 'session-error')
    return (
      <AuthLayout screen="session-error">
        <h1 className="ps-title">
          {copy('Reconnect to your account', 'اپنے اکاؤنٹ سے دوبارہ جڑیں')}
        </h1>
        <p className="ps-sub" role="status">{copy(
          'You’re still signed in. Try again to open your profile.',
          'آپ سائن ان ہیں۔ اپنا پروفائل کھولنے کے لیے دوبارہ کوشش کریں۔'
        )}</p>
        <div className="gw-api-actions">
          <button type="button" className="gw-button gw-primary" disabled={busy} onClick={() => restore()}>
            {copy('Try again', 'دوبارہ کوشش کریں')}
          </button>
          <button className="gw-button gw-secondary" disabled={busy} onClick={signOut}>
            {copy('Sign out on this device', 'اس ڈیوائس سے سائن آؤٹ کریں')}
          </button>
        </div>
      </AuthLayout>
    )
  if (screen === 'phone')
    return (
      <PhoneScreen
        onBack={() => setScreen('login')}
        onContinue={async (number) => {
          const result = await api.requestPhone(number)
          setPhone(number)
          setExpires(result?.expires_in ?? 300)
          setScreen('otp')
        }}
      />
    )
  if (screen === 'otp')
    return (
      <OtpScreen
        phoneNumber={phone}
        expiresIn={expires}
        onBack={() => setScreen('phone')}
        onResend={() => api.requestPhone(phone)}
        onVerify={async (code) => {
          const { account } = await api.verifyPhone(phone, code, signupRoleRef.current)
          await restore(account)
        }}
      />
    )
  if (screen === 'role')
    return (
      <ModeScreen
        onBack={signOut}
        onSelect={async (role) => {
          try {
            await api.setRole(role)
          } catch (failure) {
            if (failure.status !== 400) throw failure
            const current = await api.getMe()
            if (!current.role_key) throw failure
          }
          await restore()
        }}
      />
    )
  if (screen === 'profile')
    return (
      <AuthLayout
        screen={user.role_key === 'WORKER' ? 'worker-profile' : 'profile'}
        onBack={user.role_key === 'WORKER' ? undefined : signOut}
      >
        <h1 className="ps-title">
          {user.role_key === 'WORKER'
            ? copy('Build your worker profile', 'اپنا ورکر پروفائل بنائیں')
            : copy('Complete your profile', 'اپنا پروفائل مکمل کریں')}
        </h1>
        <p className="ps-sub">
          {user.role_key === 'WORKER'
            ? copy(
                'Your worker role is set. Add your details, services and location, then review before saving.',
                'آپ کا ورکر کا کردار طے ہے۔ تفصیلات، سروسز اور مقام درج کریں، پھر محفوظ کرنے سے پہلے جائزہ لیں۔'
              )
            : copy(
                'Your details are saved to your GharWork account.',
                'آپ کی تفصیلات گھر ورک اکاؤنٹ میں محفوظ ہوں گی۔'
              )}
        </p>
        <ProfileForm
          profile={profile}
          user={user}
          onCancel={user.role_key === 'WORKER' ? signOut : undefined}
          cancelLabel={copy('Sign out', 'سائن آؤٹ')}
          leaving={busy}
          onSaved={(saved) => {
            setProfile(saved)
            celebrate()
            enterApp(true)
          }}
        />
      </AuthLayout>
    )
  if (screen === 'app')
    return (
      <BookingSharingProvider key={user?.id ?? 'guest'}><AppScreen
        key={user?.id ?? 'guest'}
        user={user}
        profile={profile}
        onProfile={(saved) => {
          if (!saved || !user || (saved.user?.id ?? saved.user) !== user.id) return
          api.rememberProfile(user.role_key, saved)
          setProfile(saved)
        }}
        onUser={setUser}
        onDeleted={() => {
          setProfile(null)
          history.replaceState(
            history.state,
            '',
            `/home${location.search}`
          )
          setScreen('profile')
        }}
        onLogout={signOut}
        signingOut={busy}
        onSignIn={() => {
          setError(null)
          setScreen('login')
        }}
      /></BookingSharingProvider>
    )
  return (
    <OnboardingScreen
      onPhone={() => {
        if (!signupRoleRef.current) return
        setError(null)
        setScreen('phone')
      }}
      onGoogle={google}
      onExplore={() => {
        setUser(null)
        setProfile(null)
        setScreen('app')
      }}
      role={signupRole}
      onRole={setSignupRole}
      busy={busy}
      error={error}
    />
  )
}
