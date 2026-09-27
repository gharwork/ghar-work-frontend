import { useLang } from './i18n.jsx'
import AuthLayout from './AuthLayout.jsx'
import Illustration from './Illustration.jsx'

export default function LocationScreen({ onBack, onEnable, onManual }) {
  const { t } = useLang()
  return (
    <AuthLayout screen="location" onBack={onBack}>
      <div className="ps-hero">
        <Illustration name="location" className="illus-sm" />
      </div>

      <div className="loc-processing">
        <span className="loc-spinner" aria-hidden="true" />
        <span>{t.location.processing}</span>
      </div>

      <h1 className="ps-title">{t.location.title}</h1>
      <p className="ps-sub loc-sub">{t.location.sub}</p>

      <div className="loc-actions">
        <button className="btn btn-primary" onClick={onEnable}>
          {t.location.turnOn}
        </button>
        <button className="btn btn-light" onClick={onManual}>
          {t.location.manual}
        </button>
      </div>
    </AuthLayout>
  )
}
