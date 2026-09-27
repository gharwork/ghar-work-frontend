import { useLang } from './i18n.jsx'
import AuthLayout from './AuthLayout.jsx'
import Illustration from './Illustration.jsx'

export default function ModeScreen({ onBack, onSelect }) {
  const { t } = useLang()
  return (
    <AuthLayout screen="mode" onBack={onBack}>
      <div className="ps-hero">
        <Illustration name="mode" className="illus-sm" />
      </div>

      <h1 className="ps-title mode-title">{t.mode.title}</h1>
      <p className="ps-sub mode-sub">{t.mode.sub}</p>

      <div className="loc-actions">
        <button className="btn btn-primary" onClick={() => onSelect?.('customer')}>
          {t.mode.customer}
        </button>
        <button className="btn btn-light" onClick={() => onSelect?.('worker')}>
          {t.mode.worker}
        </button>
      </div>
    </AuthLayout>
  )
}
