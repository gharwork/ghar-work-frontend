import { ArrowRight, BadgeCheck, BriefcaseBusiness, ListChecks, ShieldAlert } from 'lucide-react'
import { useRemote } from '@/ApiUi.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import Hero, { HeroStat, SectionHeading } from '@/components/luxe/Hero.jsx'
import { CountUp } from '@/components/luxe/motion.jsx'
import { CardGridSkeleton, EmptyPanel, ErrorPanel } from '@/components/luxe/States.jsx'
import { listMyServices, searchMarketJobs } from '@/marketApi.js'
import { media } from '@/media.js'
import JobMarketCard from './JobMarketCard.jsx'

export default function WorkerDashboard({ profile, newJobs, onNavigate }) {
  const copy = useCopy()
  const services = useRemote((signal) => listMyServices(signal), [])
  const jobs = useRemote((signal) => searchMarketJobs({ mine: true, page_size: 3 }, signal), [])
  const live = (services.data || []).filter((service) => service.is_active && service.review_status === 'APPROVED' && profile?.is_verified_worker).length
  const verified = Boolean(profile?.is_verified_worker)
  const cards = [
    {
      icon: ListChecks,
      value: services.loading ? '—' : live,
      label: copy('Live services', 'فعال سروسز'),
      action: copy('Manage services', 'سروسز کا انتظام'),
      target: 'services',
    },
    {
      icon: BriefcaseBusiness,
      value: newJobs,
      label: copy('New jobs for you', 'آپ کے لیے نئے کام'),
      action: copy('Browse customer jobs', 'کسٹمر کے کام دیکھیں'),
      target: 'jobs',
    },
    {
      icon: BadgeCheck,
      value: profile?.jobs_completed ?? 0,
      label: copy('Jobs completed', 'مکمل کام'),
      action: copy('View hires', 'ہائرز دیکھیں'),
      target: 'bookings',
    },
  ]

  return (
    <div className="ui-scope grid gap-10 pb-10">
      <Hero
        eyebrow={copy('Worker studio', 'ورکر اسٹوڈیو')}
        title={copy(`Good to see you, ${profile?.first_name || 'there'}.`, `خوش آمدید، ${profile?.first_name || ''}۔`)}
        description={copy(
          'Keep your services sharp, reply to customers quickly, and pick up new jobs near you.',
          'اپنی سروسز بہتر رکھیں، کسٹمر کو جلد جواب دیں اور قریب کے نئے کام حاصل کریں۔'
        )}
        image={media.workerHero}
        icon="tool"
        aside={<HeroStat value={verified ? copy('Verified', 'تصدیق شدہ') : profile?.verification_declined ? copy('Declined', 'مسترد') : copy('Pending review', 'زیر جائزہ')} label={copy('Account status', 'اکاؤنٹ کی حیثیت')} />}
      >
        <Button variant="gold" size="lg" className="lx-sheen" onClick={() => onNavigate('jobs')}>
          {copy('Find customer jobs', 'کسٹمر کے کام تلاش کریں')}
          <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="border-white/25 bg-white/5 text-night-text hover:bg-white/15"
          onClick={() => onNavigate('services')}
        >
          {copy('Post another service', 'ایک اور سروس شامل کریں')}
        </Button>
      </Hero>

      {!verified && (
        <section className="lx-rise flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-warning/30 bg-warning-soft px-6 py-5 text-warning">
          <p className="flex items-start gap-3 text-sm">
            <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            {copy(
              'Get verified to earn the badge, appear first in listings and message customers on their jobs.',
              'بیج، فہرست میں پہلی جگہ اور کسٹمر کے کاموں پر پیغام کے لیے تصدیق کروائیں۔'
            )}
          </p>
          <Button variant="outline" onClick={() => onNavigate('verification')}>
            {copy('Start verification', 'تصدیق شروع کریں')}
          </Button>
        </section>
      )}

      <section className="grid gap-5 md:grid-cols-3">
        {cards.map((card, index) => (
          <button
            key={card.target}
            type="button"
            style={{ '--i': index }}
            onClick={() => onNavigate(card.target)}
            className="lx-rise lx-lift group grid cursor-pointer gap-4 rounded-2xl border bg-card p-6 text-start shadow-card"
          >
            <span className="flex items-center justify-between">
              <span className="grid size-11 place-items-center rounded-full bg-accent text-primary">
                <card.icon className="size-5" aria-hidden="true" />
              </span>
              <strong className="font-display text-4xl font-bold tracking-tight"><CountUp value={card.value} /></strong>
            </span>
            <span className="text-sm text-muted-foreground">{card.label}</span>
            <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-primary">
              {card.action}
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180" aria-hidden="true" />
            </span>
          </button>
        ))}
      </section>

      <section className="lx-scroll grid gap-6">
        <SectionHeading
          eyebrow={copy('Fresh for you', 'آپ کے لیے تازہ')}
          title={copy('Latest jobs in your services', 'آپ کی سروسز کے تازہ کام')}
        >
          <Button variant="outline" onClick={() => onNavigate('jobs')}>
            {copy('See all jobs', 'تمام کام دیکھیں')}
          </Button>
        </SectionHeading>
        <ErrorPanel error={jobs.error} onRetry={jobs.retry} />
        {jobs.loading && <CardGridSkeleton count={3} />}
        {!jobs.loading && !jobs.error && !jobs.data.rows.length && (
          <EmptyPanel
            icon="search"
            title={copy('No new jobs in your services yet', 'آپ کی سروسز میں ابھی کوئی نیا کام نہیں')}
            description={copy('Add more services to see more customer jobs.', 'مزید کام دیکھنے کے لیے مزید سروسز شامل کریں۔')}
            action={copy('Add a service', 'سروس شامل کریں')}
            onAction={() => onNavigate('services')}
          />
        )}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {(jobs.data?.rows || []).map((job, index) => (
            <JobMarketCard key={job.id} job={job} index={index} onOpen={() => onNavigate(`jobs/${job.id}`)} />
          ))}
        </div>
      </section>
    </div>
  )
}
