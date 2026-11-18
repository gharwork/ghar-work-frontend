import { useState } from 'react'
import { useLang } from './i18n.jsx'
import { useTheme } from './theme.jsx'
import WelcomeVisual from './WelcomeVisual.jsx'
import SignInPanel from './SignInPanel.jsx'
import { Modal, useCopy } from './Ui.jsx'
import Icon from './Icons.jsx'

export { SIGNUP_ROLES } from './SignupRolePicker.jsx'

export default function OnboardingScreen(props) {
  const { lang, toggle } = useLang()
  const { isDark, toggle: toggleTheme } = useTheme()
  const copy = useCopy()
  const [info, setInfo] = useState(false)
  return (
    <div className="gw-welcome">
      <WelcomeVisual />
      <main className="gw-welcome-panel">
        <header className="gw-welcome-bar">
          <button className="gw-welcome-language" onClick={toggle}>
            <Icon name="globe" size={16} />
            {lang === 'en' ? 'اردو' : 'English'}
          </button>
          <button
            className="gw-icon-button"
            aria-label={copy('Change theme', 'تھیم تبدیل کریں')}
            onClick={toggleTheme}
          >
            <Icon name={isDark ? 'sun' : 'moon'} />
          </button>
        </header>
        <SignInPanel {...props} />
        <footer className="gw-welcome-foot">
          <span>
            <Icon name="info" size={13} />
            {copy(
              'Browsing does not create an account.',
              'سروسز دیکھنے سے اکاؤنٹ نہیں بنتا۔'
            )}{' '}
            <button onClick={() => setInfo(true)}>
              {copy('Learn more', 'مزید جانیں')}
            </button>
          </span>
          <span>GharWork &copy; {new Date().getFullYear()}</span>
        </footer>
      </main>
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
