import { useCallback, useEffect, useRef, useState } from 'react'
import SplashScreen from './SplashScreen.jsx'
import OnboardingScreen from './OnboardingScreen.jsx'
import PhoneScreen from './PhoneScreen.jsx'
import OtpScreen from './OtpScreen.jsx'
import ModeScreen from './ModeScreen.jsx'
import AuthLayout from './AuthLayout.jsx'
import AppScreen from './AppScreen.jsx'
import ProfileForm from './ProfileForm.jsx'
import ProfileLookup from './ProfileLookup.jsx'
import { ErrorNotice } from './ApiUi.jsx'
import { useCopy, useUi } from './Ui.jsx'
import * as api from './api.js'

export default function App() {
  const copy = useCopy()
  const { notify } = useUi()
  const [screen, setScreen] = useState('loading')
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [phone, setPhone] = useState('')
  const [expires, setExpires] = useState(300)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const epoch = useRef(0)
  const signing = useRef(false)
  const signingOut = useRef(false)
  const isNewUser = useRef(false)

  const restore = useCallback(async () => {
    const attempt = ++epoch.current
    setScreen('loading')
    setError(null)
    try {
      const account = await api.getMe()
      if (attempt !== epoch.current) return
      setUser(account)
      setProfile(null)
      if (!account.role_key) {
        setScreen('role')
        return
      }
      if (account.role_key === 'ADMIN') {
        setScreen('app')
        return
      }
      try {
        const saved = await api.getProfile(account.role_key)
        if (attempt !== epoch.current) return
        setProfile(saved)
        setScreen('app')
      } catch (failure) {
        if (attempt !== epoch.current) return
        if (api.isMissingProfile(failure)) setScreen('profile')
        else if (failure.code === 'profile_lookup_required') setScreen(isNewUser.current ? 'profile' : 'profile-lookup')
        else throw failure
      }
    } catch (failure) {
      if (attempt !== epoch.current) return
      setError(failure)
      setScreen(failure.status === 401 ? 'login' : 'session-error')
    }
  }, [])

  useEffect(() => {
    const changed = () => {
      epoch.current += 1
      setUser(null)
      setProfile(null)
      isNewUser.current = false
      if (api.hasTokens()) restore()
      else setScreen('login')
    }
    const expired = () => {
      epoch.current += 1
      setUser(null)
      setProfile(null)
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
    else setScreen(/^#worker\/[1-9]\d*$/.test(location.hash) ? 'app' : 'login')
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
      await api.logout()
    } catch {
      notify(
        'Signed out on this device. The server could not confirm token revocation.',
        'info'
      )
    } finally {
      signingOut.current = false
      setUser(null)
      setProfile(null)
      setError(null)
      setScreen('login')
      setBusy(false)
      history.replaceState(
        history.state,
        '',
        `${location.pathname}${location.search}`
      )
    }
  }
  const google = async (credential) => {
    if (signing.current || !credential) return
    signing.current = true
    setBusy(true)
    setError(null)
    try {
      const signedIn = await api.googleSignIn(credential)
      isNewUser.current = !!signedIn.is_new_user
      await restore()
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
          {copy('Unable to load your account', 'اکاؤنٹ لوڈ نہیں ہو سکا')}
        </h1>
        <ErrorNotice error={error} onRetry={restore} />
        <button
          className="gw-button gw-secondary"
          disabled={busy}
          onClick={signOut}
        >
          {copy('Sign out on this device', 'اس ڈیوائس سے سائن آؤٹ کریں')}
        </button>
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
          const signedIn = await api.verifyPhone(phone, code)
          isNewUser.current = !!signedIn.is_new_user
          await restore()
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
  if (screen === 'profile-lookup') return <ProfileLookup user={user} onLogout={signOut} onCreate={() => setScreen('profile')} onSaved={(saved) => { setProfile(saved); setScreen('app') }} />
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
          user={user}
          onCancel={user.role_key === 'WORKER' ? signOut : undefined}
          cancelLabel={copy('Sign out', 'سائن آؤٹ')}
          leaving={busy}
          onSaved={(saved) => {
            setProfile(saved)
            if (user.role_key === 'WORKER')
              history.replaceState(
                history.state,
                '',
                `${location.pathname}${location.search}#home`
              )
            setScreen('app')
          }}
        />
      </AuthLayout>
    )
  if (screen === 'app')
    return (
      <AppScreen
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
            `${location.pathname}${location.search}#home`
          )
          setScreen('profile')
        }}
        onLogout={signOut}
        signingOut={busy}
        onSignIn={() => {
          setError(null)
          setScreen('login')
        }}
      />
    )
  return (
    <OnboardingScreen
      onPhone={() => {
        setError(null)
        setScreen('phone')
      }}
      onGoogle={google}
      onExplore={() => {
        setUser(null)
        setProfile(null)
        setScreen('app')
      }}
      busy={busy}
      error={error?.message}
    />
  )
}
