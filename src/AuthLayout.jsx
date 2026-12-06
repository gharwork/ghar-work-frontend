import BrandMark from './BrandMark.jsx'
import { useLang } from './i18n.jsx'
import { useCopy } from './Ui.jsx'
import { SlideDots, SlideStack, useSlides } from './components/fx/PhotoSlider.jsx'
import Icon from './Icons.jsx'
import Particles from './components/fx/Particles.jsx'

export default function AuthLayout({
  children,
  screen = 'name',
  onBack,
  step,
  steps,
}) {
  const { lang, toggle } = useLang()
  const copy = useCopy()
  const worker = screen === 'worker-profile'
  const slides = worker
    ? [
        { src: '/home-repair.webp', caption: copy('Repairs', 'مرمت') },
        { src: '/category-electrician.webp', caption: copy('Electrical work', 'بجلی کا کام') },
        { src: '/category-painter.webp', caption: copy('Painting', 'پینٹنگ') },
      ]
    : [
        { src: '/home-interior.webp', caption: copy('A home that feels right', 'ایک پُرسکون گھر') },
        { src: '/home-cleaning.webp', caption: copy('Cleaning', 'صفائی') },
        { src: '/home-plumbing.webp', caption: copy('Plumbing', 'پلمبنگ') },
      ]
  const slider = useSlides(slides.length, 5000)
  return (
    <div
      className={`auth gw-auth-layout${worker ? ' gw-worker-onboarding' : ''}`}
    >
      <aside className="gw-auth-aside fx-host">
        <Particles quantity={45} />
        <div className="gw-brand">
          <BrandMark />
          <span>
            ghar<span>work</span>
            <i />
          </span>
        </div>
        <div className="gw-auth-story">
          <span className="gw-eyebrow">
            {worker
              ? copy('YOUR SKILLS. YOUR IDENTITY.', 'آپ کی مہارت، آپ کی پہچان۔')
              : copy('YOUR HOME. YOUR WAY.', 'آپ کا گھر، آپ کی مرضی۔')}
          </span>
          <h2>
            {worker
              ? copy('Let your skills', 'اپنی مہارت کو')
              : copy('A little care.', 'تھوڑی سی دیکھ بھال۔')}
            <br />
            <em>
              {worker
                ? copy('speak for you.', 'اپنی پہچان بنائیں۔')
                : copy('A lot more living.', 'بہت سا سکون۔')}
            </em>
          </h2>
          <p>
            {worker
              ? copy(
                  'A clear profile helps people understand your work. Start with your details and the services you offer.',
                  'واضح پروفائل سے لوگ آپ کے کام کو سمجھ سکتے ہیں۔ اپنی تفصیلات اور سروسز سے ابتدا کریں۔'
                )
              : copy(
                  'One place for the little things that make home feel better. Let us get your space set up.',
                  'ان چھوٹے کاموں کے لیے ایک جگہ جو گھر کو بہتر بناتے ہیں۔ اپنی ورک اسپیس تیار کریں۔'
                )}
          </p>
          <div className="fx-aside-slides">
            <SlideStack slides={slides} index={slider.index} />
            <SlideDots slides={slides} slider={slider} label={copy('Photos', 'تصاویر')} />
          </div>
          <div className="gw-auth-value">
            <span className="gw-mini-icon">
              <Icon name="bookmark" size={20} />
            </span>
            <div>
              <strong>
                {worker
                  ? copy(
                      'Your professional introduction.',
                      'آپ کا پیشہ ورانہ تعارف۔'
                    )
                  : copy(
                      'A place for your plans.',
                      'آپ کے منصوبوں کے لیے ایک جگہ۔'
                    )}
              </strong>
              <p>
                {worker
                  ? copy(
                      'Your experience, your services, your profile.',
                      'آپ کا تجربہ، آپ کی سروسز، آپ کا پروفائل۔'
                    )
                  : copy(
                      'Explore services. Save ideas. Make room for more.',
                      'سروسز دیکھیں، خیالات محفوظ کریں، آسانی پیدا کریں۔'
                    )}
              </p>
            </div>
          </div>
        </div>
        <span className="gw-auth-tagline">
          {copy('A little help. A better home.', 'تھوڑی مدد، بہتر گھر۔')}
        </span>
      </aside>
      <section className="auth-panel gw-auth-panel fx-host">
        <Particles quantity={60} />
        <div className="auth-inner" key={screen}>
          <div className="ps-head">
            {onBack ? (
              <button
                className="gw-icon-button"
                onClick={onBack}
                aria-label={copy('Back', 'واپس')}
              >
                <Icon name="arrow" style={{ transform: 'rotate(180deg)' }} />
              </button>
            ) : (
              <span />
            )}
            <button className="gw-welcome-language" onClick={toggle}>
              <Icon name="globe" size={16} />
              {lang === 'en' ? 'اردو' : 'English'}
            </button>
          </div>
          {steps && (
            <div className="gw-auth-progress">
              <span>
                {copy(`Step ${step} of ${steps}`, `مرحلہ ${step} از ${steps}`)}
              </span>
              <div
                role="progressbar"
                aria-label={copy('Setup progress', 'سیٹ اپ کے مراحل')}
                aria-valuenow={step}
                aria-valuemin={0}
                aria-valuemax={steps}
              >
                <i
                  style={{
                    width: `${(step / steps) * 100}%`,
                    '--fx-from': `${((step - 1) / steps) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}
          {children}
        </div>
      </section>
    </div>
  )
}
