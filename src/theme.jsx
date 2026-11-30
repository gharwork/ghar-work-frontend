import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { DEFAULT_COLORS, fetchSiteColors, readableAccent, saveSiteColors } from './siteTheme.js'
import { headingFonts, bodyFonts, cardShadows } from './appearance.js'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [colors, setColors] = useState(null)
  const [colorsError, setColorsError] = useState(null)
  const pendingRead = useRef(null)
  const refreshColors = useCallback(async () => {
    pendingRead.current?.abort()
    const controller = new AbortController()
    pendingRead.current = controller
    try {
      const next = await fetchSiteColors(controller.signal)
      if (!controller.signal.aborted) {
        setColors(next)
        setColorsError(null)
      }
    } catch (error) {
      if (!controller.signal.aborted) setColorsError(error)
    } finally {
      if (pendingRead.current === controller) pendingRead.current = null
    }
  }, [])

  useEffect(() => {
    const refreshVisible = () => {
      if (!document.hidden && !pendingRead.current) refreshColors()
    }
    refreshVisible()
    const timer = setInterval(refreshVisible, 15000)
    document.addEventListener('visibilitychange', refreshVisible)
    window.addEventListener('online', refreshVisible)
    return () => {
      clearInterval(timer)
      pendingRead.current?.abort()
      pendingRead.current = null
      document.removeEventListener('visibilitychange', refreshVisible)
      window.removeEventListener('online', refreshVisible)
    }
  }, [refreshColors])

  const publishColors = async (draft) => {
    const saved = await saveSiteColors(draft)
    pendingRead.current?.abort()
    setColors(saved)
    setColorsError(null)
  }
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('theme')
      return saved === 'dark' || saved === 'light' ? saved : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    } catch {
      return 'light'
    }
  })

  useLayoutEffect(() => {
    const root = document.documentElement
    const palette = colors || DEFAULT_COLORS
    root.style.setProperty('--site-light', readableAccent(palette.light_accent, false))
    root.style.setProperty('--site-dark', readableAccent(palette.dark_accent, true))
    root.dataset.theme = theme
    const appearance = palette.appearance || {}
    root.style.setProperty('--gw-display', headingFonts[appearance.heading_font] || headingFonts.brand)
    root.style.setProperty('--gw-body-font', bodyFonts[appearance.body_font] || bodyFonts.brand)
    root.style.setProperty('--gw-shadow', cardShadows[appearance.shadow] || cardShadows.soft)
    root.dataset.headingStyle = appearance.heading_font || 'brand'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.body).backgroundColor)
  }, [theme, colors])

  useEffect(() => {
    try {
      localStorage.setItem('theme', theme)
    } catch {
      /* ignore */
    }
  }, [theme])

  const toggle = () => setTheme((v) => (v === 'dark' ? 'light' : 'dark'))

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggle, isDark: theme === 'dark', colors, colorsError, refreshColors, publishColors }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
