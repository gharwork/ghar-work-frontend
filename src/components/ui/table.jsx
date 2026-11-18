import { cn } from '@/lib/utils'

function Table({ className, label, ...props }) {
  return (
    <div className="w-full overflow-x-auto" tabIndex={0} role="region" aria-label={label}>
      <table className={cn('w-full min-w-[640px] text-sm', className)} {...props} />
    </div>
  )
}

function TableHeader({ className, ...props }) {
  return <thead className={cn('bg-secondary/60', className)} {...props} />
}

function TableBody({ className, ...props }) {
  return <tbody className={cn('[&_tr:last-child]:border-b-0', className)} {...props} />
}

function TableRow({ className, ...props }) {
  return (
    <tr
      className={cn('border-b transition-colors hover:bg-secondary/40', className)}
      {...props}
    />
  )
}

function TableHead({ className, ...props }) {
  return (
    <th
      scope="col"
      className={cn(
        'h-11 px-4 text-start text-xs font-semibold tracking-wide whitespace-nowrap text-muted-foreground uppercase',
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }) {
  return <td className={cn('px-4 py-3 align-middle', className)} {...props} />
}

export { Table, TableBody, TableCell, TableHead, TableHeader, TableRow }
