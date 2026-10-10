import { useState, useEffect, useCallback } from 'react'
import SplashScreen from './SplashScreen.jsx'
import OnboardingScreen from './OnboardingScreen.jsx'
import PhoneScreen from './PhoneScreen.jsx'
import OtpScreen from './OtpScreen.jsx'
import PasskeyScreen from './PasskeyScreen.jsx'
import NameScreen from './NameScreen.jsx'
import ModeScreen from './ModeScreen.jsx'
import LocationScreen from './LocationScreen.jsx'
import CityScreen from './CityScreen.jsx'
import AppScreen from './AppScreen.jsx'
import * as api from './api.js'

// Build a display name from the backend user object.
function fullNameOf(u) {
  return [u?.first_name, u?.last_name].filter(Boolean).join(' ').trim()
}

// Splash stays on screen 2s (fast net) → 5s (slow net), clamped.
function getSplashDuration() {
  const c =
    navigator.connection || navigator.mozConnection || navigator.webkitConnection
  let ms = 3000
  if (c && c.effectiveType) {
    switch (c.effectiveType) {
      case '4g':
        ms = 2000
        break
      case '3g':
        ms = 3500
        break
      case '2g':
      case 'slow-2g':
        ms = 5000
        break
      default:
        ms = 3000
    }
  }
  return Math.min(5000, Math.max(2000, ms))
}

export default function App() {
  // 'splash' → 'leaving' (fade out) → 'login'
  const [screen, setScreen] = useState('splash')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [selectedCity, setSelectedCity] = useState(null)
  const [userName, setUserName] = useState('')
  const [restoredUser, setRestoredUser] = useState(null)
  const [selectedRole, setSelectedRole] = useState(null)
  // Tokens hon to session check hone tak login screen par mat jao (no flash).
  const [authChecked, setAuthChecked] = useState(() => !api.hasTokens())

  // Restore an existing session on load (tokens kept in localStorage).
  useEffect(() => {
    let active = true
    if (!api.hasTokens()) return
    api
      .getMe()
      .then((u) => {
        if (!active || !u) return
        const full = fullNameOf(u)
        if (full) setUserName(full)
        setRestoredUser(u)
      })
      .catch(() => api.clearTokens())
      .finally(() => {
        if (active) setAuthChecked(true)
      })
    return () => {
      active = false
    }
  }, [])

  // If the session restores while we're on the login screen, jump straight in.
  useEffect(() => {
    if (restoredUser && screen === 'login') {
      setScreen(restoredUser.role_key ? 'app' : 'name')
    }
  }, [restoredUser, screen])

  // Google sign-in: exchange the ID token, pull the name, branch on role.
  const handleGoogle = useCallback(async (credential) => {
    if (!credential) return
    try {
      const data = await api.googleSignIn(credential)
      const u = data.user || {}
      const full = fullNameOf(u)
      if (full) setUserName(full)
      setRestoredUser(u)
      // Returning user with a role → straight into the app. Otherwise run the
      // onboarding flow (name → role → location), name pre-filled from Google.
      setScreen(u.role_key ? 'app' : 'name')
    } catch (e) {
      console.error('Google sign-in failed:', e)
      window.alert(e.message || 'Google sign-in failed. Please try again.')
    }
  }, [])

  const handleLogout = useCallback(async () => {
    try {
      await api.logout()
    } catch {
      /* ignore */
    }
    setUserName('')
    setRestoredUser(null)
    setSelectedCity(null)
    setSelectedRole(null)
    setScreen('login')
  }, [])

  // Save the onboarding details to the backend profile. The (possibly edited)
  // name is persisted here — if the user left it unchanged, the Google name is
  // sent as-is. Worker profiles need CNIC + categories (no screen yet), so we
  // only complete the customer profile for now.
  const persistProfile = useCallback(async (role, name, city) => {
    if (!api.hasTokens() || role === 'worker') return
    const parts = (name || '').trim().split(/\s+/)
    const first_name = parts.shift() || ''
    const last_name = parts.join(' ')
    try {
      await api.createCustomerProfile({
        first_name,
        last_name,
        address_line: city?.name || '',
        city: city?.name || '',
        formatted_address: city
          ? [city.name, city.region, city.country].filter(Boolean).join(', ')
          : undefined,
      })
    } catch (e) {
      console.error('Profile save failed:', e)
    }
  }, [])

  useEffect(() => {
    if (screen !== 'splash') return
    const t = setTimeout(() => setScreen('leaving'), getSplashDuration())
    return () => clearTimeout(t)
  }, [screen])

  useEffect(() => {
    if (screen !== 'leaving') return
    // Session check pending? Ruko — login flash se bachne ke liye.
    if (!authChecked) return
    const t = setTimeout(() => {
      if (restoredUser) setScreen(restoredUser.role_key ? 'app' : 'name')
      else setScreen('login')
    }, 450) // fade-out length
    return () => clearTimeout(t)
  }, [screen, authChecked, restoredUser])

  if (screen === 'phone')
    return (
      <PhoneScreen
        onBack={() => setScreen('login')}
        onNext={(fullNumber) => {
          setPhoneNumber(fullNumber)
          setScreen('otp')
        }}
      />
    )
  if (screen === 'otp')
    return (
      <OtpScreen
        phoneNumber={phoneNumber}
        onBack={() => setScreen('phone')}
        onVerify={(code) => {
          console.log('OTP submitted:', code)
          setScreen('passkey')
        }}
        onResend={() => {
          console.log('Resend OTP to:', phoneNumber)
        }}
      />
    )
  if (screen === 'passkey')
    return (
      <PasskeyScreen
        onBack={() => setScreen('otp')}
        onCreate={() => {
          console.log('Create passkey')
          setScreen('name')
        }}
        onSkip={() => {
          console.log('Skip passkey')
          setScreen('name')
        }}
      />
    )
  if (screen === 'name')
    return (
      <NameScreen
        initialName={userName}
        onBack={() => setScreen('passkey')}
        onNext={(name) => {
          setUserName(name)
          setScreen('mode')
        }}
      />
    )
  if (screen === 'mode')
    return (
      <ModeScreen
        onBack={() => setScreen('name')}
        onSelect={async (mode) => {
          setSelectedRole(mode)
          const roleKey = mode === 'worker' ? 'WORKER' : 'CUSTOMER'
          // Google session → set the role on the backend. (Mock phone path has
          // no tokens, so it just continues the flow.)
          if (api.hasTokens()) {
            try {
              const u = await api.setRole(roleKey)
              if (u) setRestoredUser(u)
            } catch (e) {
              // 400 "Role is already set" is fine — just continue.
              console.error('Set role failed:', e)
            }
          }
          setScreen('location')
        }}
      />
    )
  if (screen === 'location')
    return (
      <LocationScreen
        onBack={() => setScreen('mode')}
        onEnable={() => {
          console.log('Turn on location')
          setScreen('city')
        }}
        onManual={() => {
          console.log('Choose location manually')
          setScreen('city')
        }}
      />
    )
  if (screen === 'city')
    return (
      <CityScreen
        onBack={() => setScreen('location')}
        onSelect={async (c) => {
          setSelectedCity(c)
          const role =
            selectedRole || (restoredUser?.role_key === 'WORKER' ? 'worker' : 'customer')
          await persistProfile(role, userName, c)
          setScreen('app')
        }}
      />
    )
  if (screen === 'app')
    return <AppScreen city={selectedCity} userName={userName} onLogout={handleLogout} />
  if (screen === 'login')
    return <OnboardingScreen onPhone={() => setScreen('phone')} onGoogle={handleGoogle} />
  return <SplashScreen leaving={screen === 'leaving'} />
}
