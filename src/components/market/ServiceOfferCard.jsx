import { MessageCircle } from 'lucide-react'
import Icon from '@/Icons.jsx'
import { useCopy } from '@/Ui.jsx'
import { spotlight } from '@/components/luxe/motion.jsx'
import { Button } from '@/components/ui/button'
import { formatMoney, formatYears } from '@/components/luxe/format.js'
import { categoryIcon } from '@/media.js'

export default function ServiceOfferCard({ service, index = 0, canContact, busy, onChat }) {
  const copy = useCopy()
  return (
    <article
      style={{ '--i': index }}
      onPointerMove={spotlight}
      className="lx-rise lx-lift lx-spot grid gap-4 rounded-2xl border bg-card p-6 shadow-card"
    >
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-primary" aria-hidden="true">
          <Icon name={categoryIcon(service.category)} size={22} />
        </span>
        <div className="grid gap-1">
          <h3 className="font-display text-xl font-bold tracking-tight">{service.category.service_name}</h3>
          <span className="text-[13px] text-muted-foreground">{formatYears(service.years_experience, copy)}</span>
        </div>
        <div className="ms-auto grid justify-items-end text-end">
          <span className="text-[11px] tracking-wide text-muted-foreground uppercase">{copy('From', 'ابتدائی')}</span>
          <strong className="font-display text-2xl font-bold tracking-tight text-primary">{formatMoney(service.price)}</strong>
        </div>
      </div>
      {service.description && (
        <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">{service.description}</p>
      )}
      {canContact && (
        <div>
          <Button variant="outline" busy={busy} onClick={onChat}>
            <MessageCircle aria-hidden="true" />
            {copy('Ask about this service', 'اس سروس کے بارے میں پوچھیں')}
          </Button>
        </div>
      )}
    </article>
  )
}
