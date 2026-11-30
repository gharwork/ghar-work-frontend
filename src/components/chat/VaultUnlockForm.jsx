import { useState } from 'react'
import { useCopy } from '../../Ui.jsx'

const MIN_LENGTH = 12

export default function VaultUnlockForm({ onUnlock }) {
  const copy = useCopy()
  const [passphrase, setPassphrase] = useState('')

  return <form className="gw-live-unlock" onSubmit={event => { event.preventDefault(); onUnlock(passphrase); setPassphrase('') }}>
    <div>
      <strong>{copy('Restore your existing chats', 'اپنی پرانی گفتگو بحال کریں')}</strong>
      <p>{copy('Enter your previous chat passphrase once. Future sign-ins will open your chats automatically on this browser.', 'اپنا سابقہ چیٹ پاس فریز ایک بار درج کریں۔ آئندہ اس براؤزر پر سائن ان کرتے ہی آپ کی گفتگو کھل جائے گی۔')}</p>
    </div>
    <label>{copy('Chat passphrase', 'چیٹ پاس فریز')}
      <input type="password" value={passphrase} minLength={MIN_LENGTH} maxLength={1024} autoComplete="off" required
        onChange={event => setPassphrase(event.target.value)} />
    </label>
    <button className="gw-button gw-primary" disabled={passphrase.length < MIN_LENGTH}>{copy('Restore chats', 'گفتگو بحال کریں')}</button>
  </form>
}
