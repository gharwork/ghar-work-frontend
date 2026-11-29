import { ArrowRight, Clock, MapPin } from 'lucide-react'
import { useCopy } from '@/Ui.jsx'
import { spotlight } from '@/components/luxe/motion.jsx'
import { Badge } from '@/components/ui/badge'
import { formatDistance, formatMoney, timeAgo } from '@/components/luxe/format.js'

export default function JobMarketCard({ job, index = 0, onOpen }) {
  const copy = useCopy()
  const place = [job.customer.city, formatDistance(job.distance_km, copy)].filter(Boolean).join(' · ')
  return (
    <article
      style={{ '--i': index }}
      onPointerMove={spotlight}
      className="lx-rise lx-lift lx-spot group relative grid content-start gap-4 rounded-2xl border bg-card p-5 shadow-card"
    >
      <div className="flex items-start justify-between gap-3">
        <Badge>{job.service_category.service_name}</Badge>
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="size-3.5" aria-hidden="true" />
          {timeAgo(job.created_at, copy)}
        </span>
      </div>
      <h3 className="line-clamp-2 font-display text-xl leading-snug font-bold tracking-tight">{job.title}</h3>
      <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
        {job.description || copy('The customer will share details in chat.', 'کسٹمر تفصیل چیٹ میں بتائیں گے۔')}
      </p>
      <div className="flex items-end justify-between gap-3 border-t pt-4">
        <div className="grid gap-1">
          <span className="text-[11px] tracking-wide text-muted-foreground uppercase">{copy('Budget', 'بجٹ')}</span>
          <strong className="font-display text-xl font-bold tracking-tight text-primary">
            {job.budget == null ? copy('Open to offers', 'پیشکش پر') : formatMoney(job.budget)}
          </strong>
        </div>
        {place && (
          <span className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground">
            <MapPin className="size-4 text-primary" aria-hidden="true" />
            {place}
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border text-sm font-semibold transition-colors duration-300 after:absolute after:inset-0 after:rounded-2xl group-hover:border-ink group-hover:bg-ink group-hover:text-ink-foreground"
      >
        {copy('View job', 'کام دیکھیں')}
        <ArrowRight className="lx-nudge size-4 rtl:rotate-180" aria-hidden="true" />
      </button>
    </article>
  )
}
