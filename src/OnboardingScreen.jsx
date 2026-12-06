import { useState } from 'react'
import { useLang } from './i18n.jsx'
import { useTheme } from './theme.jsx'
import WelcomeVisual from './WelcomeVisual.jsx'
import SignInPanel from './SignInPanel.jsx'
import { Modal, useCopy } from './Ui.jsx'
import Icon from './Icons.jsx'
import Particles from './components/fx/Particles.jsx'

export { SIGNUP_ROLES } from './SignupRolePicker.jsx'

export default function OnboardingScreen(props) {
  const { lang, toggle } = useLang()
  const { isDark, toggle: toggleTheme } = useTheme()
  const copy = useCopy()
  const [info, setInfo] = useState(false)
  return (
    <div className="gw-welcome">
      <WelcomeVisual />
      <main className="gw-welcome-panel fx-host">
        <Particles />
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
                'Choose Customer to find help or Worker to offer services. Then continue with your phone or Google account.',
                'مدد لینے کے لیے کسٹمر اور خدمات دینے کے لیے ورکر چنیں۔ پھر فون یا گوگل سے جاری رکھیں۔'
              )}
            </p>
          </div>
        </Modal>
      )}
    </div>
  )
}
