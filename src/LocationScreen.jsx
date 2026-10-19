import { useLang } from './i18n.jsx'
import AuthLayout from './AuthLayout.jsx'
import Illustration from './Illustration.jsx'
import { useCopy } from './Ui.jsx'

export default function LocationScreen({ onBack, onManual }) {
  const { t } = useLang()
  const copy = useCopy()
  return (
    <AuthLayout screen="location" onBack={onBack}>
      <div className="ps-hero">
        <Illustration name="location" className="illus-sm" />
      </div>

      <h1 className="ps-title">
        {copy('Where is home?', 'آپ کا گھر کہاں ہے؟')}
      </h1>
      <p className="ps-sub loc-sub">
        {copy(
          'Choose a city for your workspace. Live location detection is not connected yet.',
          'اپنی ورک اسپیس کے لیے شہر منتخب کریں۔ خودکار مقام کی شناخت ابھی منسلک نہیں۔'
        )}
      </p>

      <div className="loc-actions">
        <button className="btn btn-primary" onClick={onManual}>
          {t.location.manual}
        </button>
      </div>
    </AuthLayout>
  )
}
