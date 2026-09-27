import gwLogo from '/gw-logo.png'
import { brand } from './brand.js'
import { useLang } from './i18n.jsx'

export default function SplashScreen({ leaving = false }) {
  const { t } = useLang()
  return (
    <div className={`page splash${leaving ? ' is-leaving' : ''}`}>
      <div className="phone">
        <div className="screen">
          <div className="tagline">
            <span className="line line-1">{t.splash.line1}</span>
            <span className="line line-2">{t.splash.line2}</span>
          </div>

          <div className="brand">
            <img src={gwLogo} alt={`${brand.name} logo`} className="brand-logo" />
            <span className="brand-name">{brand.name}</span>
          </div>

          <div className="home-indicator" />
        </div>
      </div>
    </div>
  )
}
