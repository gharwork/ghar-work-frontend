import { useCopy } from '../../Ui.jsx'

const MIN_LENGTH = 12

export default function VaultUnlockForm({ passphrase, busy, onChange, onUnlock }) {
  const copy = useCopy()
  const blocked = busy || passphrase.length < MIN_LENGTH

  return <form className="gw-live-unlock" onSubmit={event => { event.preventDefault(); onUnlock(false) }}>
    <div>
      <strong>{copy('Unlock encrypted messages on this device', 'اس ڈیوائس پر محفوظ پیغامات کھولیں')}</strong>
      <p>{copy('Use a separate chat passphrase (12+ characters). It stays on this device. Keep it safe: your account sign-in cannot recover encryption keys.', 'چیٹ کے لیے الگ پاس فریز رکھیں۔ یہ سرور پر نہیں جاتا۔ اسے محفوظ رکھیں۔')}</p>
    </div>
    <label>{copy('Chat passphrase', 'چیٹ پاس فریز')}
      <input type="password" value={passphrase} minLength={MIN_LENGTH} maxLength={1024} autoComplete="off" required
        onChange={event => onChange(event.target.value)} />
    </label>
    <button className="gw-button gw-primary" disabled={blocked}>{copy('Unlock messages', 'پیغامات کھولیں')}</button>
    <button className="gw-button gw-secondary" type="button" disabled={blocked} onClick={() => onUnlock(true)}>
      {copy('Set up this device', 'ڈیوائس ترتیب دیں')}
    </button>
  </form>
}
