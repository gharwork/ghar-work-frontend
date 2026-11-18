import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

const fieldClass =
  'w-full rounded-md border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground aria-invalid:border-destructive disabled:opacity-60'

const Input = forwardRef(function Input({ className, type = 'text', ...props }, ref) {
  return <input ref={ref} type={type} className={cn(fieldClass, 'h-10', className)} {...props} />
})

const Textarea = forwardRef(function Textarea({ className, rows = 3, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(fieldClass, 'min-h-20 resize-y py-2', className)}
      {...props}
    />
  )
})

const NativeSelect = forwardRef(function NativeSelect({ className, children, ...props }, ref) {
  return (
    <select ref={ref} className={cn(fieldClass, 'h-10 cursor-pointer pe-8', className)} {...props}>
      {children}
    </select>
  )
})

function Label({ className, ...props }) {
  return (
    <label
      className={cn('text-[13px] font-semibold text-foreground', className)}
      {...props}
    />
  )
}

export { Input, Label, NativeSelect, Textarea }
