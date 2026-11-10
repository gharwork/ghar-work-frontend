import { useState } from 'react'
import { useLang } from './i18n.jsx'
import { cities } from './cities.js'
import AuthLayout from './AuthLayout.jsx'
import Illustration from './Illustration.jsx'
import { Modal, useCopy } from './Ui.jsx'
import Icon from './Icons.jsx'

export default function CityScreen({ onBack, onSelect }) {
  const { t } = useLang()
  const copy = useCopy()
  const [pickerOpen, setPickerOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState(false)
  const filtered = cities.filter((city) =>
    `${city.name} ${city.region}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  )
  const select = async (city) => {
    if (busy) return
    setBusy(true)
    setPickerOpen(false)
    try {
      await onSelect?.(city)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <AuthLayout screen="city" onBack={busy ? undefined : onBack}>
        <div className="ps-hero">
          <Illustration name="city" className="illus-sm" />
        </div>
        <h1 className="ps-title">{t.city.title}</h1>
        <p className="ps-sub loc-sub">{t.city.sub}</p>
        <div className="loc-actions">
          <button
            className="btn btn-primary"
            disabled={busy}
            onClick={() => setPickerOpen(true)}
          >
            {busy ? (
              <>
                <span className="gw-spinner" />
                {copy('Saving your details...', 'تفصیلات محفوظ ہو رہی ہیں...')}
              </>
            ) : (
              t.city.choose
            )}
          </button>
        </div>
      </AuthLayout>
      {pickerOpen && (
        <Modal title={t.city.pickTitle} onClose={() => setPickerOpen(false)}>
          <div className="gw-picker-body">
            <label className="gw-search-field">
              <Icon name="search" />
              <input
                placeholder={t.city.search}
                aria-label={t.city.search}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <div className="gw-picker-results">
              {filtered.map((city) => (
                <button key={city.name} onClick={() => select(city)}>
                  <span className="gw-mini-icon">
                    <Icon name="pin" />
                  </span>
                  <span>
                    <strong>{city.name}</strong>
                    <small>
                      {city.region}, {city.country}
                    </small>
                  </span>
                  <Icon name="chevron" size={16} />
                </button>
              ))}
              {!filtered.length && (
                <p className="gw-no-results">{t.city.empty}</p>
              )}
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
