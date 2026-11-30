import { Pause, Pencil, Play, Trash2 } from 'lucide-react'
import Icon from '@/Icons.jsx'
import { useCopy } from '@/Ui.jsx'
import { spotlight } from '@/components/luxe/motion.jsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatMoney, formatYears } from '@/components/luxe/format.js'
import { categoryIcon } from '@/media.js'

export default function ServiceManageCard({ service, index = 0, verified, busy, onEdit, onToggle, onRemove }) {
  const copy = useCopy()
  return (
    <article
      style={{ '--i': index }}
      onPointerMove={spotlight}
      className="lx-rise lx-lift lx-spot grid content-start gap-4 rounded-2xl border bg-card p-6 shadow-card"
    >
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-primary" aria-hidden="true">
          <Icon name={categoryIcon(service.category)} size={22} />
        </span>
        <div className="grid min-w-0 gap-1.5">
          <h2 className="truncate font-display text-xl font-bold tracking-tight">{service.category.service_name}</h2>
          <Badge variant={service.review_status === 'PENDING_REVIEW' ? 'warning' : 'neutral'} className="justify-self-start">
            {service.review_status === 'DECLINED' ? copy('Declined', 'مسترد') : service.review_status === 'PENDING_REVIEW' ? copy('Pending review', 'زیر جائزہ') : verified && service.is_active ? copy('Live', 'فعال') : copy('Paused', 'رکی ہوئی')}
          </Badge>
        </div>
      </div>
      <div className="flex items-baseline justify-between gap-3 border-y py-3">
        <span className="text-[13px] text-muted-foreground">{formatYears(service.years_experience, copy)}</span>
        <strong className="font-display text-2xl font-bold tracking-tight text-primary">{formatMoney(service.price)}</strong>
      </div>
      <p className="line-clamp-3 min-h-[3.75rem] text-sm text-muted-foreground">
        {service.description ||
          copy('Add a short description so customers know what is included.', 'مختصر تفصیل شامل کریں تاکہ کسٹمر جان سکیں کہ کیا شامل ہے۔')}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" disabled={busy || !verified} onClick={onEdit}>
          <Pencil aria-hidden="true" />
          {copy('Edit', 'ترمیم')}
        </Button>
        <Button variant="outline" size="sm" busy={busy} disabled={!verified} onClick={onToggle}>
          {!busy && (service.is_active ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />)}
          {service.is_active ? copy('Pause', 'روکیں') : copy('Make live', 'فعال کریں')}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="ms-auto text-destructive hover:bg-destructive-soft"
          disabled={busy}
          onClick={onRemove}
        >
          <Trash2 aria-hidden="true" />
          {copy('Remove', 'ہٹائیں')}
        </Button>
      </div>
    </article>
  )
}
