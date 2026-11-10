import { useState } from 'react'
import { useLang } from './i18n.jsx'
import { useTheme } from './theme.jsx'
import GoogleOverlay from './GoogleOverlay.jsx'
import { Modal, Photo, useCopy } from './Ui.jsx'
import Icon from './Icons.jsx'

export const SIGNUP_ROLES = ['CUSTOMER', 'WORKER']

export default function OnboardingScreen({
  onPhone,
  onGoogle,
  onExplore,
  role = '',
  onRole,
  busy,
  error,
}) {
  const { lang, toggle } = useLang()
  const { isDark, toggle: toggleTheme } = useTheme()
  const copy = useCopy()
  const [info, setInfo] = useState(false)
  const roleCards = [
    {
      key: 'CUSTOMER',
      icon: 'home',
      title: copy('I need help at home', 'مجھے گھر کے کام میں مدد چاہیے'),
      sub: copy('Post jobs and hire trusted workers', 'کام پوسٹ کریں اور قابلِ اعتماد ورکر رکھیں'),
    },
    {
      key: 'WORKER',
      icon: 'tool',
      title: copy('I offer my services', 'میں اپنی سروسز پیش کرتا ہوں'),
      sub: copy('Build a worker profile and get hired', 'ورکر پروفائل بنائیں اور کام حاصل کریں'),
    },
  ]
  const pickRole = (key) => {
    if (busy || !onRole) return
    onRole(role === key ? '' : key)
  }
  return (
    <div className="gw-welcome">
      <header className="gw-welcome-header">
        <a
          className="gw-brand"
          href="#"
          onClick={(event) => event.preventDefault()}
        >
          <span className="gw-brand-mark">
            <Icon name="home" size={25} />
          </span>
          <span>
            ghar<span>work</span>
            <i />
          </span>
        </a>
        <nav aria-label={copy('Welcome preferences', 'خوش آمدید کی ترجیحات')}>
          <button className="gw-welcome-language" onClick={toggle}>
            <Icon name="globe" size={17} />
            {lang === 'en' ? 'اردو' : 'English'}
          </button>
          <button
            className="gw-icon-button"
            aria-label={copy('Change theme', 'تھیم تبدیل کریں')}
            onClick={toggleTheme}
          >
            <Icon name={isDark ? 'sun' : 'moon'} />
          </button>
          <button
            className="gw-button gw-secondary"
            onClick={onExplore}
            disabled={busy}
          >
            {copy('Take a look around', 'سروسز دیکھیں')}
            <Icon name="arrow" size={16} />
          </button>
        </nav>
      </header>
      <main className="gw-welcome-main">
        <section className="gw-welcome-story">
          <span className="gw-eyebrow">
            <span className="gw-status-dot" />
            {copy('A LITTLE HELP. A BETTER HOME.', 'تھوڑی مدد، بہتر گھر۔')}
          </span>
          <h1>
            {copy('Life happens.', 'زندگی چلتی رہتی ہے۔')}
            <br />
            {copy('Let home feel', 'گھر کو بنائیں')}
            <br />
            <em>{copy('a little easier.', 'کچھ زیادہ آسان۔')}</em>
          </h1>
          <p>
            {copy(
              'The small fixes. The fresh starts. The things you never quite get around to. A happier home begins right here.',
              'چھوٹی مرمت، نئی شروعات اور وہ کام جو رہ جاتے ہیں۔ خوشگوار گھر کی شروعات یہیں سے کریں۔'
            )}
          </p>
          <div className="gw-welcome-image-wrap">
            <Photo
              src="/home-interior.webp"
              className="gw-welcome-photo"
              alt={copy(
                'A bright, welcoming living room',
                'روشن اور خوبصورت کمرہ'
              )}
              eager
            />
            <span className="gw-floating-note">
              <span>
                <Icon name="sparkle" size={23} />
              </span>
              <span>
                <strong>
                  {copy('Less on your list.', 'فہرست میں کم کام۔')}
                </strong>
                <small>
                  {copy(
                    'More time for what matters.',
                    'اہم چیزوں کے لیے زیادہ وقت۔'
                  )}
                </small>
              </span>
            </span>
            <span className="gw-image-stamp">
              <Icon name="home" size={18} />
              {copy('Made for your everyday', 'آپ کی روزمرہ زندگی کے لیے')}
            </span>
          </div>
        </section>
        <section className="gw-signin-card">
          <div className="gw-signin-icon">
            <Icon name="home" size={27} />
            <span>
              <Icon name="sparkle" size={12} />
            </span>
          </div>
          <span className="gw-eyebrow">
            {copy('WELCOME TO GHARWORK', 'گھر ورک میں خوش آمدید')}
          </span>
          <h2>{copy('Make yourself at home.', 'اپنی جگہ پر خوش آمدید۔')}</h2>
          <p>
            {copy(
              'A more organised home life starts with you.',
              'منظم گھریلو زندگی کی شروعات آپ سے۔'
            )}
          </p>
          <fieldset
            className="gw-signup-roles"
            disabled={busy}
            aria-describedby="gw-signup-role-hint"
          >
            <legend>
              {copy('New here? Join as', 'نئے ہیں؟ شامل ہوں بطور')}
            </legend>
            <div className="gw-signup-role-grid">
              {roleCards.map((card) => (
                <label
                  key={card.key}
                  className={`gw-signup-role${role === card.key ? ' selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="signup-role"
                    value={card.key}
                    checked={role === card.key}
                    onChange={() => pickRole(card.key)}
                    onClick={() => role === card.key && pickRole(card.key)}
                  />
                  <span className="gw-mini-icon" aria-hidden="true">
                    <Icon name={card.icon} size={18} />
                  </span>
                  <span>
                    <strong>{card.title}</strong>
                    <small>{card.sub}</small>
                  </span>
                  <Icon name="check" size={14} />
                </label>
              ))}
            </div>
            <p id="gw-signup-role-hint" className="gw-signup-role-hint">
              {role === 'WORKER'
                ? copy(
                    'After you sign in you will set up your worker profile. This role is permanent.',
                    'سائن ان کے بعد آپ اپنا ورکر پروفائل بنائیں گے۔ یہ کردار مستقل ہے۔'
                  )
                : role === 'CUSTOMER'
                  ? copy(
                      'After you sign in you will add your name and address. This role is permanent.',
                      'سائن ان کے بعد آپ اپنا نام اور پتہ درج کریں گے۔ یہ کردار مستقل ہے۔'
                    )
                  : copy(
                      'Already have an account? Just sign in below.',
                      'پہلے سے اکاؤنٹ ہے؟ نیچے سائن ان کریں۔'
                    )}
            </p>
          </fieldset>
          <div className="gw-signin-actions" aria-busy={busy}>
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
            <div className="gw-divider">
              <span>{copy('or start exploring', 'یا سروسز دیکھیں')}</span>
            </div>
            <button
              className="gw-button gw-primary gw-button-full"
              onClick={onExplore}
              disabled={busy}
            >
              {copy('Explore home services', 'گھریلو سروسز دیکھیں')}
              <Icon name="arrow" size={18} />
            </button>
            <button
              className="gw-phone-preview"
              onClick={onPhone}
              disabled={busy}
            >
              {copy('Sign in with phone', 'فون سے سائن ان کریں')}
              <Icon name="chevron" size={14} />
              <span>{copy('OTP', 'تصدیقی کوڈ')}</span>
            </button>
          </div>
          <div className="gw-signin-benefits">
            {[
              [
                'search',
                copy(
                  'Find your next home service',
                  'اپنی اگلی گھریلو سروس تلاش کریں'
                ),
              ],
              [
                'heart',
                copy('Keep your profile up to date', 'اپنا پروفائل تازہ رکھیں'),
              ],
              [
                'calendar',
                copy(
                  'Manage your account in one place',
                  'اپنے اکاؤنٹ کا انتظام ایک جگہ کریں'
                ),
              ],
            ].map(([icon, text]) => (
              <span key={icon}>
                <Icon name={icon} size={17} />
                {text}
                <Icon name="check" size={14} />
              </span>
            ))}
          </div>
          <p className="gw-signin-foot">
            <Icon name="info" size={14} />
            {copy(
              'Browsing does not create an account. This app connects to the development backend.',
              'سروسز دیکھنے سے اکاؤنٹ نہیں بنتا۔ یہ ایپ ڈیولپمنٹ بیک اینڈ سے منسلک ہے۔'
            )}{' '}
            <button onClick={() => setInfo(true)}>
              {copy('Learn more', 'مزید جانیں')}
            </button>
          </p>
        </section>
      </main>
      <footer className="gw-welcome-footer">
        <span>
          {copy(
            'Thoughtfully made for the place you call home.',
            'اس جگہ کے لیے جہاں آپ کا گھر ہے۔'
          )}
        </span>
        <span>
          GharWork &copy; {new Date().getFullYear()}
          <span className="gw-footer-dot" />
          {copy('Your home. Your pace.', 'آپ کا گھر۔ آپ کی سہولت۔')}
        </span>
      </footer>
      {info && (
        <Modal
          title={copy('Before you begin', 'شروع کرنے سے پہلے')}
          onClose={() => setInfo(false)}
        >
          <div className="gw-help-body">
            <p>
              {copy(
                'Google and phone sign-in use the GharWork development authentication service. Profile changes are saved to your account.',
                'گوگل اور فون سائن ان گھر ورک کی ڈیولپمنٹ سروس استعمال کرتے ہیں۔ پروفائل کی تبدیلیاں اکاؤنٹ میں محفوظ ہوتی ہیں۔'
              )}
            </p>
            <div className="gw-notice">
              <Icon name="info" />
              <p>
                {copy(
                  'Passkeys, bookings, provider search, payments and messaging are not available in this release. Only implemented backend features are enabled.',
                  'پاس کی، بکنگ، ورکر تلاش، ادائیگیاں اور پیغامات اس ریلیز میں دستیاب نہیں۔ صرف موجودہ بیک اینڈ کی سہولتیں فعال ہیں۔'
                )}
              </p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
