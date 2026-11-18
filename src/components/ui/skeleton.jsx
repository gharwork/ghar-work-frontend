import { cn } from '@/lib/utils'

function Skeleton({ className, ...props }) {
  return (
    <span
      aria-hidden="true"
      className={cn('block animate-pulse rounded-md bg-secondary', className)}
      {...props}
    />
  )
}

export { Skeleton }
