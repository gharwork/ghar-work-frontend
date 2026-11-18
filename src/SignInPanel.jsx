import GoogleOverlay from './GoogleOverlay.jsx'
import SignupRolePicker from './SignupRolePicker.jsx'
import { useCopy } from './Ui.jsx'
import Icon from './Icons.jsx'

export default function SignInPanel({
  onPhone,
  onGoogle,
  onExplore,
  role,
  onRole,
  busy,
  error,
}) {
  const copy = useCopy()
  return (
    <section className="gw-signin" aria-labelledby="gw-signin-title">
      <header className="gw-signin-head">
        <span className="gw-signin-mark" aria-hidden="true">
          <Icon name="home" size={22} />
          <i>
            <Icon name="sparkle" size={10} />
          </i>
        </span>
        <span className="gw-eyebrow">
          {copy('WELCOME TO GHARWORK', 'گھر ورک میں خوش آمدید')}
        </span>
        <h2 id="gw-signin-title">
          {copy('Make yourself at home.', 'اپنی جگہ پر خوش آمدید۔')}
        </h2>
        <p>
          {copy(
            'Sign in or create your account in a few seconds.',
            'چند سیکنڈ میں سائن ان کریں یا اکاؤنٹ بنائیں۔'
          )}
        </p>
      </header>
      <div className="gw-signin-body">
        <SignupRolePicker role={role} onRole={onRole} busy={busy} />
        <div className="gw-signin-methods" aria-busy={busy}>
          {busy ? (
            <div className="gw-signin-loading" role="status">
              <span className="gw-spinner" />
              {copy('Signing you in securely...', 'آپ سائن ان ہو رہے ہیں...')}
            </div>
          ) : (
            <GoogleOverlay onCredential={onGoogle} />
          )}
          {error && (
            <p className="gw-form-error" role="alert">
              {error}
            </p>
          )}
          <span className="gw-signin-or">{copy('or', 'یا')}</span>
          <button className="gw-signin-phone" onClick={onPhone} disabled={busy}>
            <span>
              <Icon name="phone" size={16} />
            </span>
            {copy('Continue with phone', 'فون سے جاری رکھیں')}
            <Icon name="arrow" size={16} />
          </button>
        </div>
        <p className="gw-signin-trust">
          <Icon name="shield" size={13} />
          {copy(
            'Secure sign-in. No passwords to remember.',
            'محفوظ سائن ان۔ کوئی پاس ورڈ یاد رکھنے کی ضرورت نہیں۔'
          )}
        </p>
      </div>
      <footer className="gw-signin-foot">
        <span>{copy('Just looking around?', 'صرف دیکھنا چاہتے ہیں؟')}</span>
        <button onClick={onExplore} disabled={busy}>
          {copy('Explore services', 'سروسز دیکھیں')}
          <Icon name="arrow" size={14} />
        </button>
      </footer>
    </section>
  )
}
