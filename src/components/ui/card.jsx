import { cn } from '@/lib/utils'

function Card({ className, ...props }) {
  return (
    <section
      className={cn('rounded-xl border bg-card text-card-foreground shadow-card', className)}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }) {
  return (
    <div
      className={cn('flex flex-wrap items-start justify-between gap-3 p-5 pb-0', className)}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }) {
  return <h2 className={cn('text-base font-bold tracking-tight', className)} {...props} />
}

function CardDescription({ className, ...props }) {
  return <p className={cn('text-sm text-muted-foreground', className)} {...props} />
}

function CardContent({ className, ...props }) {
  return <div className={cn('p-5', className)} {...props} />
}

export { Card, CardContent, CardDescription, CardHeader, CardTitle }
