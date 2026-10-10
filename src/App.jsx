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
    return () => {
      active = false
    }
  }, [])

  // If the session restores while we're on the login screen, jump straight in.
  useEffect(() => {
    if (restoredUser && screen === 'login') {
      setScreen(restoredUser.role_key ? 'app' : 'mode')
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
      setScreen(u.role_key ? 'app' : 'mode')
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
    setScreen('login')
  }, [])

  useEffect(() => {
    if (screen !== 'splash') return
    const t = setTimeout(() => setScreen('leaving'), getSplashDuration())
    return () => clearTimeout(t)
  }, [screen])

  useEffect(() => {
    if (screen !== 'leaving') return
    const t = setTimeout(() => {
      if (restoredUser) setScreen(restoredUser.role_key ? 'app' : 'mode')
      else setScreen('login')
    }, 450) // fade-out length
    return () => clearTimeout(t)
  }, [screen, restoredUser])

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
        onBack={() => setScreen('passkey')}
        onNext={(name) => {
          console.log('Name:', name)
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
          const roleKey = mode === 'worker' ? 'WORKER' : 'CUSTOMER'
          // Logged in via Google → set the role on the backend, then enter the app.
          if (api.hasTokens()) {
            try {
              const u = await api.setRole(roleKey)
              if (u) setRestoredUser(u)
            } catch (e) {
              // 400 "Role is already set" is fine — just continue.
              console.error('Set role failed:', e)
            }
            setScreen('app')
          } else {
            // No backend session (mock phone path) → keep the original flow.
            setScreen('location')
          }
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
        onSelect={(c) => {
          console.log('City selected:', c.name)
          setSelectedCity(c)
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
