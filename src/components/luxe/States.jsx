import { RotateCcw } from 'lucide-react'
import Icon from '@/Icons.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

export function CardGridSkeleton({ count = 6, className }) {
  const copy = useCopy()
  return (
    <div
      role="status"
      aria-label={copy('Loading', 'لوڈ ہو رہا ہے')}
      className={cn('grid gap-5 sm:grid-cols-2 xl:grid-cols-3', className)}
    >
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="grid gap-4 rounded-2xl border bg-card p-5">
          <div className="flex items-center gap-3">
            <Skeleton className="size-14 rounded-full" />
            <div className="grid flex-1 gap-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      ))}
    </div>
  )
}

export function EmptyPanel({ icon = 'search', title, description, action, onAction }) {
  return (
    <div className="lx-fade grid justify-items-center gap-3 rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-accent text-primary" aria-hidden="true">
        <Icon name={icon} size={28} />
      </span>
      <h2 className="font-display text-xl font-bold tracking-tight text-foreground">{title}</h2>
      {description && <p className="max-w-[46ch] text-sm text-muted-foreground">{description}</p>}
      {action && (
        <Button className="mt-2" onClick={onAction}>
          {action}
        </Button>
      )}
    </div>
  )
}

export function ErrorPanel({ error, onRetry }) {
  const copy = useCopy()
  if (!error) return null
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive-soft px-5 py-4 text-sm text-destructive"
    >
      <p>{error.message || copy('Something went wrong. Please try again.', 'کچھ غلط ہو گیا۔ دوبارہ کوشش کریں۔')}</p>
      {onRetry && (
        <Button variant="destructive-outline" size="sm" onClick={onRetry}>
          <RotateCcw aria-hidden="true" />
          {copy('Try again', 'دوبارہ کوشش کریں')}
        </Button>
      )}
    </div>
  )
}

export function Chip({ active, className, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        'inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-4 text-[13px] font-semibold whitespace-nowrap transition-colors duration-200',
        active
          ? 'border-ink bg-ink text-ink-foreground'
          : 'bg-card text-muted-foreground hover:border-gold hover:text-foreground',
        className
      )}
      {...props}
    />
  )
}
