import { useLang } from './i18n.jsx'
import AuthLayout from './AuthLayout.jsx'
import Illustration from './Illustration.jsx'
import { useCopy } from './Ui.jsx'

function FingerIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 11v4" />
      <path d="M8 12v3" />
      <path d="M16 12v3" />
      <path d="M6 10a6 6 0 0 1 12 0" />
      <path d="M9.5 9.2a3.5 3.5 0 0 1 5 3.1V16" />
    </svg>
  )
}

function ShieldIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3l7 3v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </svg>
  )
}

const ROW_ICONS = [FingerIcon, ShieldIcon, LockIcon]

export default function PasskeyScreen({ onBack, onCreate, onSkip }) {
  const { t } = useLang()
  const copy = useCopy()
  return (
    <AuthLayout screen="passkey" onBack={onBack}>
      <div className="ps-hero">
        <Illustration name="passkey" className="illus-sm" />
      </div>

      <h1 className="ps-title">
        {t.passkey.titleLead}{' '}
        <span className="ps-accent">{t.passkey.titleAccent}</span>
      </h1>
      <p className="ps-sub">
        {copy(
          'Preview the future passkey experience. No passkey or security credential will be created.',
          'مستقبل کے پاس کی سیٹ اپ کا پیش نظارہ۔ کوئی پاس کی یا سیکیورٹی سند نہیں بنائی جائے گی۔'
        )}
      </p>

      <ul className="pk-points">
        {t.passkey.rows.map((r, i) => {
          const Icon = ROW_ICONS[i] || ShieldIcon
          return (
            <li key={i}>
              <span className="pk-ic">
                <Icon />
              </span>
              <span className="pk-point-text">
                <span className="pk-point-title">{r.title}</span>
                <span className="pk-point-sub">{r.sub}</span>
              </span>
            </li>
          )
        })}
      </ul>

      <div className="pk-actions">
        <button className="btn btn-primary" onClick={onCreate}>
          {copy('Continue preview', 'پیش نظارہ جاری رکھیں')}{' '}
          <span className="btn-arrow" aria-hidden="true">
            →
          </span>
        </button>
        <button className="btn btn-light" onClick={onSkip}>
          {t.passkey.skip}
        </button>
      </div>
    </AuthLayout>
  )
}
