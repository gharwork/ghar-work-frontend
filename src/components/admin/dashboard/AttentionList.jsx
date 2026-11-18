import { BadgeCheck, CalendarX, ChevronRight, CircleCheck, UserX } from 'lucide-react'
import { useCopy } from '@/Ui.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { sectionPath } from '../layout/adminNav.js'

export default function AttentionList({ data, onNavigate }) {
  const copy = useCopy()
  const items = [
    {
      key: 'verification',
      icon: BadgeCheck,
      count: data.workers.pending_verification,
      label: copy('Workers awaiting verification', 'تصدیق کے منتظر ورکرز'),
    },
    {
      key: 'bookings',
      icon: CalendarX,
      count: data.bookings.open_cancel_requests,
      label: copy('Cancellation requests to resolve', 'منسوخی کی درخواستیں'),
    },
    {
      key: 'users',
      icon: UserX,
      count: data.users.inactive,
      label: copy('Deactivated accounts', 'غیر فعال اکاؤنٹس'),
    },
  ].filter((item) => item.count > 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy('Needs attention', 'توجہ طلب')}</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length ? (
          <ul className="grid gap-2">
            {items.map(({ key, icon: Icon, count, label }) => (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => onNavigate(sectionPath(key))}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-md border px-3 py-2.5 text-start hover:bg-secondary"
                >
                  <Icon className="size-4 text-warning" aria-hidden="true" />
                  <span className="flex-1 text-sm font-semibold">{label}</span>
                  <strong className="text-sm tabular-nums">{count}</strong>
                  <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <CircleCheck className="size-4 text-success" aria-hidden="true" />
            {copy('Everything is up to date.', 'سب کچھ مکمل ہے۔')}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
