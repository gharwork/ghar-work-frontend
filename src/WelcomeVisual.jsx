import BrandMark from './BrandMark.jsx'
import { useLang } from './i18n.jsx'
import { useCopy } from './Ui.jsx'
import Icon from './Icons.jsx'
import Particles from './components/fx/Particles.jsx'
import { SlideDots, SlideStack, useSlides } from './components/fx/PhotoSlider.jsx'
import { Words } from './components/luxe/motion.jsx'

export default function WelcomeVisual() {
  const copy = useCopy()
  const { lang } = useLang()
  const points = [
    ['shield', copy('Verified workers', 'تصدیق شدہ ورکر')],
    ['bolt', copy('Post a job in minutes', 'منٹوں میں کام پوسٹ کریں')],
    ['pin', copy('Help near you', 'آپ کے قریب مدد')],
  ]
  const slides = [
    { src: '/home-interior.webp', caption: copy('A home that feels right', 'ایک پُرسکون گھر') },
    { src: '/home-cleaning.webp', caption: copy('Cleaning', 'صفائی') },
    { src: '/home-plumbing.webp', caption: copy('Plumbing', 'پلمبنگ') },
    { src: '/home-repair.webp', caption: copy('Repairs', 'مرمت') },
  ]
  const slider = useSlides(slides.length)
  const first = copy('Life happens.', 'زندگی چلتی رہتی ہے۔')
  const second = copy('Let home feel', 'گھر کو بنائیں')
  return (
    <aside className="gw-welcome-visual">
      <SlideStack slides={slides} index={slider.index} />
      <Particles quantity={90} />
      <div className="gw-welcome-visual-body">
        <div className="gw-brand">
          <BrandMark />
          <span>
            ghar<span>work</span>
            <i />
          </span>
        </div>
        <div className="gw-welcome-visual-copy">
          <span className="gw-welcome-kicker">
            <span className="gw-status-dot" />
            {copy('A LITTLE HELP. A BETTER HOME.', 'تھوڑی مدد، بہتر گھر۔')}
          </span>
          <h1 dir={lang === 'ur' ? 'rtl' : 'ltr'}>
            <Words text={first} />
            <br />
            <Words text={second} start={first.split(' ').length} />
            <em className="fx-aurora">
              <Words
                text={copy('a little easier.', 'کچھ زیادہ آسان۔')}
                start={first.split(' ').length + second.split(' ').length}
              />
            </em>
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
          <SlideDots slides={slides} slider={slider} label={copy('Photos', 'تصاویر')} />
        </div>
      </div>
    </aside>
  )
}
