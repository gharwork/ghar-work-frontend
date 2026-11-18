import { useCopy } from './Ui.jsx'
import Icon from './Icons.jsx'

export default function WelcomeVisual() {
  const copy = useCopy()
  const points = [
    ['shield', copy('Verified workers', 'تصدیق شدہ ورکر')],
    ['bolt', copy('Post a job in minutes', 'منٹوں میں کام پوسٹ کریں')],
    ['pin', copy('Help near you', 'آپ کے قریب مدد')],
  ]
  return (
    <aside className="gw-welcome-visual">
      <img
        src="/home-interior.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        fetchPriority="high"
      />
      <div className="gw-welcome-visual-body">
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
        <div className="gw-welcome-visual-copy">
          <span className="gw-welcome-kicker">
            <span className="gw-status-dot" />
            {copy('A LITTLE HELP. A BETTER HOME.', 'تھوڑی مدد، بہتر گھر۔')}
          </span>
          <h1>
            {copy('Life happens.', 'زندگی چلتی رہتی ہے۔')}
            <br />
            {copy('Let home feel ', 'گھر کو بنائیں ')}
            <em>{copy('a little easier.', 'کچھ زیادہ آسان۔')}</em>
          </h1>
          <p>
            {copy(
              'The small fixes, the fresh starts, the things you never get around to. Trusted help for all of it, right here.',
              'چھوٹی مرمت، نئی شروعات اور وہ کام جو رہ جاتے ہیں۔ ان سب کے لیے قابلِ اعتماد مدد، یہیں۔'
            )}
          </p>
          <ul className="gw-welcome-points">
            {points.map(([icon, text]) => (
              <li key={icon}>
                <Icon name={icon} size={14} />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  )
}
