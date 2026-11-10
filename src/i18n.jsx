import { createContext, useContext, useEffect, useState } from 'react'
import { translations } from './translations.js'

const LangContext = createContext(null)

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('lang') === 'ur' ? 'ur' : 'en'
    } catch {
      return 'en'
    }
  })

  useEffect(() => {
    document.documentElement.lang = lang
    // Keep the layout LTR for both languages — we translate the text but do
    // not mirror the interface. (Urdu glyphs still render correctly via the
    // html[lang='ur'] font rule; only the box layout stays left-to-right.)
    document.documentElement.dir = 'ltr'
    try {
      localStorage.setItem('lang', lang)
    } catch {
      /* ignore */
    }
  }, [lang])

  const toggle = () => setLang((l) => (l === 'en' ? 'ur' : 'en'))

  return (
    <LangContext.Provider value={{ lang, setLang, toggle, t: translations[lang] }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang() {
  return useContext(LangContext)
}
