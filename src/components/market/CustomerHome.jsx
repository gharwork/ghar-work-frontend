import { ArrowRight, ClipboardList, MessagesSquare, Search, ShieldCheck } from 'lucide-react'
import { useRemote } from '@/ApiUi.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import Hero, { HeroStat, SectionHeading } from '@/components/luxe/Hero.jsx'
import { Marquee } from '@/components/luxe/motion.jsx'
import { CardGridSkeleton, EmptyPanel, ErrorPanel } from '@/components/luxe/States.jsx'
import { listDirectoryCategories } from '@/marketApi.js'
import { media } from '@/media.js'
import CategoryCard from './CategoryCard.jsx'
import PostJobBanner from './PostJobBanner.jsx'

export default function CustomerHome({ profile, onNavigate }) {
  const copy = useCopy()
  const categories = useRemote((signal) => listDirectoryCategories(signal), [])
  const rows = categories.data || []
  const workers = rows.reduce((total, category) => total + category.worker_count, 0)
  const steps = [
    {
      icon: Search,
      title: copy('Choose a service', 'سروس منتخب کریں'),
      text: copy('Open a category and filter by area and price.', 'کیٹیگری کھولیں اور علاقے اور قیمت سے فلٹر کریں۔'),
    },
    {
      icon: ShieldCheck,
      title: copy('Compare professionals', 'ماہرین کا موازنہ کریں'),
      text: copy('See experience, pricing and verification at a glance.', 'تجربہ، قیمت اور تصدیق ایک نظر میں دیکھیں۔'),
    },
    {
      icon: MessagesSquare,
      title: copy('Call or chat', 'کال یا چیٹ کریں'),
      text: copy('Talk directly, agree the details and hire in one tap.', 'براہ راست بات کریں، تفصیل طے کریں اور ایک ٹیپ میں ہائر کریں۔'),
    },
  ]

  return (
    <div className="ui-scope grid gap-12 pb-10">
      <Hero
        eyebrow={copy('Home services, refined', 'گھر کی خدمات، بہترین انداز میں')}
        title={
          profile?.first_name
            ? copy(`Welcome back, ${profile.first_name}.`, `خوش آمدید، ${profile.first_name}۔`)
            : copy('Trusted help, at your door.', 'قابلِ اعتماد مدد، آپ کے دروازے پر۔')
        }
        description={copy(
          'Browse skilled professionals near you, compare their prices, and reach them directly by call or chat.',
          'اپنے قریب ماہر کاریگر دیکھیں، قیمتوں کا موازنہ کریں اور کال یا چیٹ سے براہ راست رابطہ کریں۔'
        )}
        image={media.customerHero}
        aside={
          !categories.loading &&
          !categories.error && (
            <div className="flex gap-8">
              <HeroStat value={rows.length} label={copy('Services', 'سروسز')} />
              <HeroStat value={workers} label={copy('Professionals', 'ماہرین')} />
            </div>
          )
        }
      >
        <Button variant="gold" size="lg" className="lx-sheen" asChild>
          <a href="#services">
            {copy('Browse services', 'سروسز دیکھیں')}
            <ArrowRight aria-hidden="true" className="lx-nudge rtl:rotate-180" />
          </a>
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="border-white/25 bg-white/5 text-night-text hover:bg-white/15"
          onClick={() => onNavigate('jobs/new')}
        >
          <ClipboardList aria-hidden="true" />
          {copy('Post a job', 'کام پوسٹ کریں')}
        </Button>
      </Hero>

      <Marquee
        items={[
          copy('Verified professionals', 'تصدیق شدہ ماہرین'),
          copy('Private, encrypted chat', 'نجی اور محفوظ چیٹ'),
          copy('Clear prices up front', 'واضح قیمتیں'),
          copy('Hire in one tap', 'ایک ٹیپ میں ہائر'),
          copy('Your number stays private', 'آپ کا نمبر نجی رہتا ہے'),
          copy('Post a job in a minute', 'ایک منٹ میں کام پوسٹ کریں'),
        ]}
      />

      <section id="services" className="grid scroll-mt-28 gap-6">
        <SectionHeading
          eyebrow={copy('Our services', 'ہماری سروسز')}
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
          {rows.map((category, index) => (
            <CategoryCard
              key={category.id}
              category={category}
              index={index}
              onOpen={() => onNavigate(`browse/${category.id}`)}
            />
          ))}
        </div>
      </section>

      <section className="lx-scroll grid gap-6">
        <SectionHeading eyebrow={copy('How it works', 'طریقہ کار')} title={copy('Three calm steps', 'تین آسان مراحل')} />
        <ol className="grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              style={{ '--i': index }}
              className="lx-rise grid gap-3 rounded-2xl border bg-card p-6 shadow-card"
            >
              <span className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-full bg-accent text-primary">
                  <step.icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-display text-3xl text-gold" aria-hidden="true">
                  0{index + 1}
                </span>
              </span>
              <h3 className="font-display text-lg font-bold tracking-tight">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <PostJobBanner onPost={() => onNavigate('jobs/new')} />
    </div>
  )
}
