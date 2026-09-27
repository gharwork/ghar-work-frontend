import { useState, useEffect } from 'react'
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

  useEffect(() => {
    if (screen !== 'splash') return
    const t = setTimeout(() => setScreen('leaving'), getSplashDuration())
    return () => clearTimeout(t)
  }, [screen])

  useEffect(() => {
    if (screen !== 'leaving') return
    const t = setTimeout(() => setScreen('login'), 450) // fade-out length
    return () => clearTimeout(t)
  }, [screen])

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
        onSelect={(mode) => {
          console.log('Mode:', mode)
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
        onSelect={(c) => {
          console.log('City selected:', c.name)
          setSelectedCity(c)
          setScreen('app')
        }}
      />
    )
  if (screen === 'app') return <AppScreen city={selectedCity} userName={userName} />
  if (screen === 'login')
    return <OnboardingScreen onPhone={() => setScreen('phone')} />
  return <SplashScreen leaving={screen === 'leaving'} />
}
