import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'

const TONES = {
  default: 'bg-accent text-accent-foreground',
  warning: 'bg-warning-soft text-warning',
}

export default function StatCard({ icon: Icon, label, value, hint, tone = 'default', onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex cursor-pointer items-start gap-4 rounded-xl border bg-card p-5 text-start shadow-card transition-colors hover:border-primary/50"
    >
      <span className={cn('flex size-11 items-center justify-center rounded-lg', TONES[tone])}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="grid flex-1 gap-0.5">
        <span className="text-[13px] font-semibold text-muted-foreground">{label}</span>
        <strong className="text-3xl font-extrabold tracking-tight tabular-nums">{value}</strong>
        <span className="text-xs text-muted-foreground">{hint}</span>
      </span>
      <ArrowUpRight
        className="size-4 text-muted-foreground transition-colors group-hover:text-primary"
        aria-hidden="true"
      />
    </button>
  )
}
