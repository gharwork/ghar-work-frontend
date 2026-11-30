import { ArrowRight, ClipboardList } from 'lucide-react'
import { useRemote } from '@/ApiUi.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import { SectionHeading } from '@/components/luxe/Hero.jsx'
import { CardGridSkeleton, EmptyPanel, ErrorPanel } from '@/components/luxe/States.jsx'
import { listDirectoryCategories } from '@/marketApi.js'
import { media } from '@/media.js'
import CategoryCard from './CategoryCard.jsx'

export default function CustomerHome({ profile, onNavigate }) {
  const copy = useCopy()
  const categories = useRemote((signal) => listDirectoryCategories(signal), [])
  const rows = categories.data || []
  const browse = () => {
    const section = document.getElementById('services')
    section?.focus({ preventScroll: true })
    section?.scrollIntoView({ block: 'start' })
  }
  return (
    <div className="ui-scope gw-home-directory">
      <section className="gw-home-intro">
        <div className="gw-home-intro-copy">
          <h1>{profile?.first_name
            ? copy(`Welcome back, ${profile.first_name}.`, `خوش آمدید، ${profile.first_name}۔`)
            : copy('Find help for your home.', 'اپنے گھر کے لیے مدد تلاش کریں۔')}</h1>
          <p>{copy('Find a professional near you or post a job for the work you need.',
            'اپنے قریب ماہر تلاش کریں یا اپنے کام کی تفصیل پوسٹ کریں۔')}</p>
          <div className="gw-home-actions">
            <Button size="lg" onClick={browse}>{copy('Browse services', 'سروسز دیکھیں')}<ArrowRight aria-hidden="true" /></Button>
            <Button size="lg" variant="outline" onClick={() => onNavigate('jobs/new')}><ClipboardList aria-hidden="true" />{copy('Post a job', 'کام پوسٹ کریں')}</Button>
          </div>
        </div>
        <img src={media.customerHero} alt="" fetchPriority="high" className="gw-home-photo" />
      </section>

      <section id="services" tabIndex={-1} className="grid scroll-mt-28 gap-6">
        <SectionHeading
          title={copy('What do you need help with?', 'آپ کو کس کام میں مدد چاہیے؟')}
          description={copy(
            'Pick a category to see every professional who offers it.',
            'کیٹیگری منتخب کریں اور اس کے تمام ماہرین دیکھیں۔'
          )}
        />
        <ErrorPanel error={categories.error} onRetry={categories.retry} />
        {categories.loading && <CardGridSkeleton count={6} />}
        {!categories.loading && !categories.error && !rows.length && (
          <EmptyPanel
            icon="grid"
            title={copy('Services are being added', 'سروسز شامل کی جا رہی ہیں')}
            description={copy('Please check back shortly.', 'براہ کرم کچھ دیر بعد دوبارہ دیکھیں۔')}
          />
        )}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onOpen={() => onNavigate(`browse/${category.id}`)}
            />
          ))}
        </div>
      </section>

    </div>
  )
}
