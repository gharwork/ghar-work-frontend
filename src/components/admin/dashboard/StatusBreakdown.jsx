import { useCopy } from '@/Ui.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { statusLabel } from '../shared/StatusBadge.jsx'

export default function StatusBreakdown({ title, counts, order }) {
  const copy = useCopy()
  const total = order.reduce((sum, status) => sum + (counts[status] || 0), 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-3">
          {order.map((status) => {
            const count = counts[status] || 0
            const share = total ? Math.round((count / total) * 100) : 0
            return (
              <li key={status} className="grid gap-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold">{statusLabel(copy, status)}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {count} · {share}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${share}%` }} />
                </div>
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}
