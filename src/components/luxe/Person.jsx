import { BadgeCheck } from 'lucide-react'
import { useCopy } from '@/Ui.jsx'
import { cn } from '@/lib/utils'
import { initials } from './format.js'

const sizes = {
  sm: 'size-10 text-[13px]',
  md: 'size-14 text-base',
  lg: 'size-24 text-2xl',
}

export function Avatar({ name, size = 'md', className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#d9f2e7] to-[#8fd9bc] font-display font-semibold text-[#0b5a40] ring-2 ring-card ring-offset-1 ring-offset-gold',
        sizes[size],
        className
      )}
    >
      {initials(name)}
    </span>
  )
}

export function VerifiedBadge({ verified, className }) {
  const copy = useCopy()
  if (!verified)
    return (
      <span className={cn('text-xs font-medium text-muted-foreground', className)}>
        {copy('Not verified yet', 'ابھی تصدیق نہیں ہوئی')}
      </span>
    )
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs font-semibold text-success', className)}>
      <BadgeCheck className="size-4" aria-hidden="true" />
      {copy('Verified', 'تصدیق شدہ')}
    </span>
  )
}
