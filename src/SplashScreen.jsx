import BrandMark from './BrandMark.jsx'
import { useCopy } from './Ui.jsx'
import Particles from './components/fx/Particles.jsx'

export default function SplashScreen({ leaving = false }) {
  const copy = useCopy()
  return (
    <div
      className={`gw-splash fx-host${leaving ? ' leaving' : ''}`}
      role="status"
      aria-label={copy('Loading GharWork', 'گھر ورک لوڈ ہو رہا ہے')}
    >
      <Particles quantity={50} />
      <div className="gw-splash-brand">
        <span className="gw-splash-orbit" />
        <BrandMark />
      </div>
      <h1>
        ghar<span>work</span>
      </h1>
      <p>{copy('A little help. A better home.', 'تھوڑی مدد، بہتر گھر۔')}</p>
      <span className="gw-splash-progress">
        <i />
      </span>
    </div>
  )
}
