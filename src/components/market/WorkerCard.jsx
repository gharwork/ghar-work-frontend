import { ArrowRight, BriefcaseBusiness, MapPin } from 'lucide-react'
import { useCopy } from '@/Ui.jsx'
import { spotlight } from '@/components/luxe/motion.jsx'
import { Avatar, VerifiedBadge } from '@/components/luxe/Person.jsx'
import { formatDistance, formatMoney, formatYears, fullName } from '@/components/luxe/format.js'

export default function WorkerCard({ service, index = 0, onOpen }) {
  const copy = useCopy()
  const worker = service.worker
  const name = fullName(worker)
  const place = [worker.city, formatDistance(service.distance_km, copy)].filter(Boolean).join(' · ')
  return (
    <article
      style={{ '--i': index }}
      onPointerMove={spotlight}
      className="lx-rise lx-lift lx-spot group relative grid gap-4 rounded-2xl border bg-card p-5 shadow-card"
    >
      <div className="flex items-start gap-4">
        <Avatar name={name} />
        <div className="grid min-w-0 gap-1">
          <h3 className="truncate font-display text-lg font-bold tracking-tight text-foreground">{name}</h3>
          <VerifiedBadge verified={worker.is_verified_worker} />
        </div>
        <div className="ms-auto grid justify-items-end text-end">
          <span className="text-[11px] tracking-wide text-muted-foreground uppercase">
            {copy('From', 'ابتدائی')}
          </span>
          <strong className="font-display text-xl font-bold tracking-tight text-primary">{formatMoney(service.price)}</strong>
        </div>
      </div>
      <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
        {service.description || worker.bio || copy('Professional home service.', 'پیشہ ورانہ گھریلو سروس۔')}
      </p>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-muted-foreground">
        <li className="inline-flex items-center gap-1.5">
          <BriefcaseBusiness className="size-4 text-primary" aria-hidden="true" />
          {formatYears(service.years_experience, copy)}
        </li>
        {place && (
          <li className="inline-flex items-center gap-1.5">
            <MapPin className="size-4 text-primary" aria-hidden="true" />
            {place}
          </li>
        )}
      </ul>
      <button
        type="button"
        onClick={onOpen}
        className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border text-sm font-semibold text-foreground transition-colors duration-300 after:absolute after:inset-0 after:rounded-2xl group-hover:border-ink group-hover:bg-ink group-hover:text-ink-foreground"
      >
        {copy('View profile', 'پروفائل دیکھیں')}
        <ArrowRight className="lx-nudge size-4 rtl:rotate-180" aria-hidden="true" />
      </button>
    </article>
  )
}
