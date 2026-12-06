import { ArrowRight, ClipboardList } from 'lucide-react'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import HomeDirectory from './HomeDirectory.jsx'
import BigMarquee from '@/components/fx/BigMarquee.jsx'
import Particles from '@/components/fx/Particles.jsx'
import { SlideDots, SlideStack, useSlides } from '@/components/fx/PhotoSlider.jsx'
import { Words } from '@/components/luxe/motion.jsx'
import { media } from '@/media.js'
import { useTheme } from '@/theme.jsx'

export default function CustomerHome({ profile, canPost, onNavigate }) {
  const copy = useCopy()
  const { colors } = useTheme()
  const appearance = colors?.appearance || {}
  const slides = [
    { src: appearance.home_image || media.customerHero, caption: copy('A home that feels right', 'ایک پُرسکون گھر') },
    { src: media.postJob, caption: copy('Cleaning', 'صفائی') },
    { src: media.jobsHero, caption: copy('Plumbing', 'پلمبنگ') },
    { src: media.workerHero, caption: copy('Repairs', 'مرمت') },
  ].filter((slide, index, all) => all.findIndex((other) => other.src === slide.src) === index)
  const slider = useSlides(slides.length)
  const heading = profile?.first_name
    ? copy(`Welcome back, ${profile.first_name}.`, `خوش آمدید، ${profile.first_name}۔`)
    : copy('Find help for your home.', 'اپنے گھر کے لیے مدد تلاش کریں۔')
  const browse = () => {
    const section = document.getElementById('services')
    section?.focus({ preventScroll: true })
    section?.scrollIntoView({ block: 'start' })
  }
  return (
    <div className="ui-scope gw-home-directory">
      <section className="gw-home-intro fx-host lx-rise">
        <Particles quantity={45} />
        <div className="gw-home-intro-copy">
          <h1><Words text={heading} /></h1>
          <p>{copy(appearance.home_intro || 'Choose a service and find a professional near you.',
            appearance.home_intro_ur || 'سروس منتخب کریں اور اپنے قریب ماہر تلاش کریں۔')}</p>
          <div className="gw-home-actions">
            <Button size="lg" className="fx-shimmer" onClick={browse}>{copy('Browse services', 'سروسز دیکھیں')}<ArrowRight aria-hidden="true" /></Button>
            {canPost && <Button size="lg" variant="outline" onClick={() => onNavigate('jobs/new')}><ClipboardList aria-hidden="true" />{copy('Post a job', 'کام پوسٹ کریں')}</Button>}
          </div>
        </div>
        <div className="fx-home-slides">
          <SlideStack slides={slides} index={slider.index} />
          <SlideDots slides={slides} slider={slider} label={copy('Photos', 'تصاویر')} />
        </div>
      </section>

      <BigMarquee
        image={media.customerHero}
        rows={[
          [copy('Plumbing', 'پلمبنگ'), copy('Cleaning', 'صفائی'), copy('Electrician', 'الیکٹریشن'), copy('Painting', 'پینٹنگ')],
          [copy('Verified', 'تصدیق شدہ'), copy('Near you', 'آپ کے قریب'), copy('Private chat', 'نجی چیٹ'), copy('Fair prices', 'مناسب قیمت')],
        ]}
      />

      <HomeDirectory signedIn={Boolean(profile)} onNavigate={onNavigate} />

    </div>
  )
}
