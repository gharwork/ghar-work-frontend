import { useLang } from '@/i18n.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { actionLabel } from '../audit/auditLabels.js'
import { formatDate } from '../shared/format.js'

export default function RecentActivity({ entries, onViewAll }) {
  const copy = useCopy()
  const { lang } = useLang()

  return (
    <Card>
      <CardHeader>
        <div className="grid gap-1">
          <CardTitle>{copy('Recent admin activity', 'حالیہ انتظامی سرگرمی')}</CardTitle>
          <CardDescription>
            {copy('The latest changes made from this console.', 'اس کنسول سے کی گئی تازہ تبدیلیاں۔')}
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={onViewAll}>
          {copy('View audit log', 'آڈٹ لاگ دیکھیں')}
        </Button>
      </CardHeader>
      <CardContent>
        {entries.length ? (
          <ol className="grid gap-3">
            {entries.map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b pb-3 last:border-b-0 last:pb-0">
                <p className="text-sm">
                  <strong>{entry.actor_label}</strong>{' '}
                  <span className="text-muted-foreground">{actionLabel(copy, entry.action)}</span>{' '}
                  <strong>{entry.target_label || `#${entry.target_id}`}</strong>
                </p>
                <time className="text-xs text-muted-foreground" dateTime={entry.created_at}>
                  {formatDate(entry.created_at, lang, true)}
                </time>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-muted-foreground">
            {copy('No admin actions have been recorded yet.', 'ابھی تک کوئی انتظامی کارروائی درج نہیں۔')}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
