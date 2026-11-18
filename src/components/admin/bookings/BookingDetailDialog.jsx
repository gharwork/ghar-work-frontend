import { useId, useState } from 'react'
import { resolveCancelRequest } from '@/adminApi.js'
import { ErrorNotice } from '@/ApiUi.jsx'
import { useLang } from '@/i18n.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label, Textarea } from '@/components/ui/input'
import { formatDate, formatMoney, fullName } from '../shared/format.js'
import StatusBadge, { statusLabel } from '../shared/StatusBadge.jsx'
import { useAdminAction } from '../shared/useAdminAction.js'

function Detail({ label, children }) {
  return (
    <div className="grid gap-0.5">
      <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
      <dd className="text-sm font-semibold break-words">{children || '—'}</dd>
    </div>
  )
}

export default function BookingDetailDialog({ booking, onClose, onResolved }) {
  const copy = useCopy()
  const { lang } = useLang()
  const noteId = useId()
  const action = useAdminAction()
  const [note, setNote] = useState('')
  const [decision, setDecision] = useState(null)
  const pending = booking.status === 'CANCEL_REQUESTED'
  const resolve = async (choice) => {
    setDecision(choice)
    const done = await action.run(
      () => resolveCancelRequest(booking.id, choice, note.trim()),
      choice === 'APPROVE'
        ? copy('Cancellation approved.', 'منسوخی منظور ہو گئی۔')
        : copy('Cancellation rejected; booking resumed.', 'منسوخی مسترد؛ بکنگ جاری ہے۔')
    )
    if (done) onResolved()
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !action.busy && onClose()}>
      <DialogContent closeLabel={copy('Close dialog', 'ڈائیلاگ بند کریں')}>
        <DialogHeader>
          <DialogTitle>{copy(`Booking #${booking.id}`, `بکنگ #${booking.id}`)}</DialogTitle>
          <DialogDescription>
            {pending
              ? copy('The worker asked to cancel. Approving cancels the booking and reopens the job.', 'ورکر نے منسوخی کی درخواست کی ہے۔ منظوری پر بکنگ منسوخ اور کام دوبارہ کھل جائے گا۔')
              : copy('Booking details and status history.', 'بکنگ کی تفصیل اور حالت کی تاریخ۔')}
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StatusBadge status={booking.status} />
            <span className="text-sm font-bold tabular-nums">{formatMoney(booking.price_snapshot)}</span>
          </div>
          <dl className="grid gap-4 rounded-lg bg-secondary p-4 sm:grid-cols-2">
            <Detail label={copy('Customer', 'کسٹمر')}>{fullName(booking.customer_profile)}</Detail>
            <Detail label={copy('Worker', 'ورکر')}>{fullName(booking.worker_profile)}</Detail>
            <Detail label={copy('Created', 'بنائی گئی')}>{formatDate(booking.created_at, lang, true)}</Detail>
            <Detail label={copy('Job listing', 'کام')}>#{booking.job_listing_id}</Detail>
            <div className="sm:col-span-2">
              <Detail label={copy('Address', 'پتہ')}>{booking.formatted_address}</Detail>
            </div>
          </dl>
          <section className="grid gap-2" aria-label={copy('Status history', 'حالت کی تاریخ')}>
            <h3 className="text-sm font-bold">{copy('Status history', 'حالت کی تاریخ')}</h3>
            {booking.status_events?.length ? (
              <ol className="grid gap-2 border-s-2 ps-4">
                {booking.status_events.map((event) => (
                  <li key={event.id} className="grid gap-0.5 text-sm">
                    <span className="font-semibold">{statusLabel(copy, event.to_status)}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(event.created_at, lang, true)}
                      {event.note ? ` · ${event.note}` : ''}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-muted-foreground">{copy('No status changes recorded.', 'حالت میں کوئی تبدیلی درج نہیں۔')}</p>
            )}
          </section>
          {pending && (
            <div className="grid gap-1.5">
              <Label htmlFor={noteId}>{copy('Decision note', 'فیصلے کا نوٹ')}</Label>
              <Textarea
                id={noteId}
                value={note}
                maxLength={500}
                placeholder={copy('Optional. Saved to the audit log.', 'اختیاری۔ آڈٹ لاگ میں محفوظ ہوگا۔')}
                onChange={(event) => setNote(event.target.value)}
              />
            </div>
          )}
          <ErrorNotice error={action.error} />
        </DialogBody>
        <DialogFooter>
          {pending ? (
            <>
              <Button variant="outline" disabled={action.busy} busy={action.busy && decision === 'REJECT'} onClick={() => resolve('REJECT')}>
                {copy('Reject and resume', 'مسترد کریں، کام جاری')}
              </Button>
              <Button variant="destructive" disabled={action.busy} busy={action.busy && decision === 'APPROVE'} onClick={() => resolve('APPROVE')}>
                {copy('Approve cancellation', 'منسوخی منظور کریں')}
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={onClose}>
              {copy('Close', 'بند کریں')}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
