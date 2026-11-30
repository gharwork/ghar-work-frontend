import { ArrowRight, ClipboardList } from 'lucide-react'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import HomeDirectory from './HomeDirectory.jsx'
import { media } from '@/media.js'
import { useTheme } from '@/theme.jsx'

export default function CustomerHome({ profile, canPost, onNavigate }) {
  const copy = useCopy()
  const { colors } = useTheme()
  const appearance = colors?.appearance || {}
  const browse = () => {
    const section = document.getElementById('services')
    section?.focus({ preventScroll: true })
    section?.scrollIntoView({ block: 'start' })
  }
  return (
    <div className="ui-scope gw-home-directory">
      <section className="gw-home-intro lx-rise">
        <div className="gw-home-intro-copy">
          <h1>{profile?.first_name
            ? copy(`Welcome back, ${profile.first_name}.`, `خوش آمدید، ${profile.first_name}۔`)
            : copy('Find help for your home.', 'اپنے گھر کے لیے مدد تلاش کریں۔')}</h1>
          <p>{copy(appearance.home_intro || 'Choose a service and find a professional near you.',
            appearance.home_intro_ur || 'سروس منتخب کریں اور اپنے قریب ماہر تلاش کریں۔')}</p>
          <div className="gw-home-actions">
            <Button size="lg" onClick={browse}>{copy('Browse services', 'سروسز دیکھیں')}<ArrowRight aria-hidden="true" /></Button>
            {canPost && <Button size="lg" variant="outline" onClick={() => onNavigate('jobs/new')}><ClipboardList aria-hidden="true" />{copy('Post a job', 'کام پوسٹ کریں')}</Button>}
          </div>
        </div>
        <img src={appearance.home_image || media.customerHero} alt="" referrerPolicy="no-referrer" fetchpriority="high"
          onError={event => { if (event.currentTarget.getAttribute('src') !== media.customerHero) event.currentTarget.src = media.customerHero }}
          className="gw-home-photo gw-home-animated-photo" />
      </section>

      <HomeDirectory signedIn={Boolean(profile)} onNavigate={onNavigate} />

    </div>
  )
}
