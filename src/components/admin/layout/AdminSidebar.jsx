import { ShieldCheck } from 'lucide-react'
import { useCopy } from '@/Ui.jsx'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { initials } from '../shared/format.js'
import { NAV_GROUPS, sectionPath } from './adminNav.js'

function NavButton({ item, active, count, onSelect }) {
  const copy = useCopy()
  const Icon = item.icon
  return (
    <button
      type="button"
      aria-current={active ? 'page' : undefined}
      onClick={() => onSelect(sectionPath(item.key))}
      className={cn(
        'flex h-10 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-start text-sm font-semibold transition-colors',
        active
          ? 'bg-accent text-accent-foreground'
          : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
      )}
    >
      <Icon className="size-[18px]" aria-hidden="true" />
      <span className="flex-1 truncate">{copy(...item.label)}</span>
      {count > 0 && (
        <Badge variant="warning" aria-label={copy(`${count} need attention`, `${count} توجہ طلب`)}>
          {count}
        </Badge>
      )}
    </button>
  )
}

export default function AdminSidebar({ section, stats, userName, onSelect }) {
  const copy = useCopy()
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="flex items-center gap-3 px-2 pt-1">
        <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <ShieldCheck className="size-5" aria-hidden="true" />
        </span>
        <div className="grid leading-tight">
          <strong className="text-base font-extrabold tracking-tight">gharwork</strong>
          <span className="text-xs font-semibold text-muted-foreground">
            {copy('Admin console', 'ایڈمن کنسول')}
          </span>
        </div>
      </div>
      <nav className="grid flex-1 content-start gap-5 overflow-y-auto" aria-label={copy('Admin navigation', 'ایڈمن نیویگیشن')}>
        {NAV_GROUPS.map((group) => (
          <div key={group.label[0]} className="grid gap-1">
            <p className="px-3 text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
              {copy(...group.label)}
            </p>
            {group.items.map((item) => (
              <NavButton
                key={item.key}
                item={item}
                active={section === item.key}
                count={item.badge?.(stats) || 0}
                onSelect={onSelect}
              />
            ))}
          </div>
        ))}
      </nav>
      <div className="border-t pt-4">
        <div className="flex items-center gap-3 px-2">
          <span className="flex size-9 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
            {initials(userName)}
          </span>
          <div className="grid min-w-0 leading-tight">
            <strong className="truncate text-sm">{userName}</strong>
            <span className="text-xs text-muted-foreground">{copy('Administrator', 'منتظم')}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
