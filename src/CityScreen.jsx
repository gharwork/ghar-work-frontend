import { useMemo, useState } from 'react'
import { useLang } from './i18n.jsx'
import { cities } from './cities.js'
import AuthLayout from './AuthLayout.jsx'
import Illustration from './Illustration.jsx'

export default function CityScreen({ onBack, onSelect }) {
  const { t } = useLang()
  const [pickerOpen, setPickerOpen] = useState(false)
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return cities
    return cities.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q)
    )
  }, [query])

  const select = (c) => {
    if (!c.enabled) return
    setPickerOpen(false)
    setQuery('')
    onSelect?.(c)
  }

  return (
    <>
      <AuthLayout screen="city" onBack={onBack}>
        <div className="ps-hero">
          <Illustration name="city" className="illus-sm" />
        </div>

        <h1 className="ps-title">{t.city.title}</h1>
        <p className="ps-sub loc-sub">{t.city.sub}</p>

        <div className="loc-actions">
          <button className="btn btn-primary" onClick={() => setPickerOpen(true)}>
            {t.city.choose}
          </button>
        </div>
      </AuthLayout>

      {pickerOpen && (
        <div className="picker-overlay" onClick={() => setPickerOpen(false)}>
          <div className="picker" onClick={(e) => e.stopPropagation()}>
            <div className="picker-title">{t.city.pickTitle}</div>
            <div className="picker-head">
              <input
                className="picker-search"
                placeholder={t.city.search}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
              <button
                className="picker-close"
                onClick={() => setPickerOpen(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <ul className="picker-list">
              {filtered.map((c) => (
                <li key={c.name}>
                  <button
                    className="picker-item city-item"
                    onClick={() => select(c)}
                    disabled={!c.enabled}
                  >
                    <span className="city-text">
                      <span className="ci-name">{c.name}</span>
                      <span className="ci-region">
                        {c.region}, {c.country}
                      </span>
                    </span>
                    {!c.enabled && <span className="pi-soon">{t.city.soon}</span>}
                  </button>
                </li>
              ))}
              {filtered.length === 0 && (
                <li className="picker-empty">{t.city.empty}</li>
              )}
            </ul>
          </div>
        </div>
      )}
    </>
  )
}
