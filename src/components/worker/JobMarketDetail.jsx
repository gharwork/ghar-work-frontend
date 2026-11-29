import { useState } from 'react'
import { ArrowLeft, CalendarDays, Lock, MapPin, MessageCircle, UserRound } from 'lucide-react'
import { useRemote } from '@/ApiUi.jsx'
import { useCopy, useUi } from '@/Ui.jsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CardGridSkeleton, EmptyPanel, ErrorPanel } from '@/components/luxe/States.jsx'
import { daysLeft, formatDate, formatDistance, formatMoney, timeAgo } from '@/components/luxe/format.js'
import { chatError } from '@/components/market/chatError.js'
import { useLang } from '@/i18n.jsx'
import { getMarketJob, startThread, threadRoute } from '@/marketApi.js'

export default function JobMarketDetail({ id, profile, onNavigate }) {
  const copy = useCopy()
  const { lang } = useLang()
  const { notify } = useUi()
  const [opening, setOpening] = useState(false)
  const result = useRemote((signal) => getMarketJob(id, signal), [id])
  const job = result.data
  const verified = Boolean(profile?.is_verified_worker)

  const message = async () => {
    if (opening) return
    setOpening(true)
    try {
      onNavigate(threadRoute(await startThread({ job_listing_id: job.id })))
    } catch (error) {
      notify(chatError(error, copy), 'error')
    } finally {
      setOpening(false)
    }
  }

  const back = (
    <div>
      <Button variant="ghost" size="sm" onClick={() => onNavigate('jobs')}>
        <ArrowLeft aria-hidden="true" className="rtl:rotate-180" />
        {copy('All customer jobs', 'تمام کسٹمر کام')}
      </Button>
    </div>
  )
  if (result.loading) return <div className="ui-scope grid gap-6">{back}<CardGridSkeleton count={2} className="xl:grid-cols-2" /></div>
  if (!job)
    return (
      <div className="ui-scope grid gap-4">
        {back}
        {result.error?.status !== 404 && <ErrorPanel error={result.error} onRetry={result.retry} />}
        <EmptyPanel
          icon="info"
          title={copy('This job is no longer open', 'یہ کام اب دستیاب نہیں')}
          description={copy('The customer hired someone or the job expired.', 'کسٹمر نے کسی کو ہائر کر لیا یا کام کی مدت ختم ہو گئی۔')}
          action={copy('Browse open jobs', 'کھلے کام دیکھیں')}
          onAction={() => onNavigate('jobs')}
        />
      </div>
    )

  const facts = [
    [MapPin, [job.formatted_address, formatDistance(job.distance_km, copy)].filter(Boolean).join(' · ')],
    [CalendarDays, copy(`Posted ${timeAgo(job.created_at, copy)} · open ${daysLeft(job.expires_at)} more days`, `${timeAgo(job.created_at, copy)} پوسٹ ہوا · مزید ${daysLeft(job.expires_at)} دن کھلا`)],
    [UserRound, copy(`${job.customer.first_name} · ${job.customer.jobs_posted} jobs posted · member since ${formatDate(job.customer.member_since, lang)}`, `${job.customer.first_name} · ${job.customer.jobs_posted} کام پوسٹ کیے · رکنیت ${formatDate(job.customer.member_since, lang)}`)],
  ]

  return (
    <div className="ui-scope grid gap-6 pb-10">
      {back}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="lx-rise lx-grain grid gap-6 rounded-[22px] border bg-card p-6 shadow-card sm:p-9">
          <div><Badge>{job.service_category.service_name}</Badge></div>
          <h1 className="font-display text-[30px] leading-tight font-bold tracking-tight text-balance sm:text-[38px]">{job.title}</h1>
          <div className="lx-hairline" aria-hidden="true" />
          <p className="text-[15px] leading-relaxed whitespace-pre-line text-muted-foreground">
            {job.description || copy('No extra details yet. Ask the customer in chat.', 'ابھی مزید تفصیل نہیں۔ کسٹمر سے چیٹ میں پوچھیں۔')}
          </p>
          <ul className="grid gap-3">
            {facts.map(([FactIcon, text]) => (
              <li key={text} className="flex items-center gap-3 text-sm">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-primary">
                  <FactIcon className="size-4" aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </section>
        <aside className="lx-rise grid gap-4 rounded-[22px] border bg-card p-6 shadow-card lg:sticky lg:top-28">
          <span className="text-[11px] tracking-[0.2em] text-muted-foreground uppercase">{copy('Customer budget', 'کسٹمر کا بجٹ')}</span>
          <strong className="font-display text-4xl font-bold tracking-tight text-primary">
            {job.budget == null ? copy('Open to offers', 'پیشکش پر') : formatMoney(job.budget)}
          </strong>
          <Button size="lg" className="lx-sheen w-full" busy={opening} disabled={!verified} onClick={message}>
            <MessageCircle aria-hidden="true" />
            {copy('Message customer', 'کسٹمر کو پیغام بھیجیں')}
          </Button>
          {!verified && (
            <p className="rounded-lg bg-warning-soft px-3 py-2.5 text-[13px] text-warning">
              {copy('Only verified professionals can message customers.', 'صرف تصدیق شدہ ماہرین کسٹمر کو پیغام بھیج سکتے ہیں۔')}{' '}
              <button type="button" className="cursor-pointer font-semibold underline" onClick={() => onNavigate('verification')}>
                {copy('Get verified', 'تصدیق کروائیں')}
              </button>
            </p>
          )}
          <p className="flex items-start gap-2 border-t pt-4 text-[13px] text-muted-foreground">
            <Lock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            {copy(
              'The customer\'s phone number stays private. Agree the price in chat and they can hire you there.',
              'کسٹمر کا نمبر نجی رہتا ہے۔ قیمت چیٹ میں طے کریں، وہ وہیں آپ کو ہائر کر سکتے ہیں۔'
            )}
          </p>
        </aside>
      </div>
    </div>
  )
}
