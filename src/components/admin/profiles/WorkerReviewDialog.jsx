import { useId, useState } from 'react'
import { setWorkerVerification } from '@/adminApi.js'
import { ErrorNotice } from '@/ApiUi.jsx'
import { useCopy } from '@/Ui.jsx'
import { Badge } from '@/components/ui/badge'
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
import { formatMoney, fullName } from '../shared/format.js'
import StatusBadge from '../shared/StatusBadge.jsx'
import { useAdminAction } from '../shared/useAdminAction.js'

const NOTE_MIN = 5

function Detail({ label, children }) {
  return (
    <div className="grid gap-0.5">
      <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
      <dd className="text-sm font-semibold break-words">{children || '—'}</dd>
    </div>
  )
}

export default function WorkerReviewDialog({ worker, onClose, onDone }) {
  const copy = useCopy()
  const noteId = useId()
  const action = useAdminAction()
  const [note, setNote] = useState('')
  const verified = worker.is_verified_worker
  const trimmed = note.trim()
  const noteMissing = verified && trimmed.length < NOTE_MIN
  const submit = async (event) => {
    event.preventDefault()
    if (noteMissing) return
    const done = await action.run(
      () => setWorkerVerification(worker.id, !verified, trimmed),
      verified ? copy('Verification removed.', 'تصدیق ہٹا دی گئی۔') : copy('Worker verified.', 'ورکر کی تصدیق ہو گئی۔')
    )
    if (done) onDone()
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !action.busy && onClose()}>
      <DialogContent closeLabel={copy('Close dialog', 'ڈائیلاگ بند کریں')}>
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>{copy('Review worker', 'ورکر کا جائزہ')}</DialogTitle>
            <DialogDescription>
              {copy('Check the identity details before changing verification.', 'تصدیق تبدیل کرنے سے پہلے شناختی تفصیلات دیکھیں۔')}
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="text-base">{fullName(worker) || `#${worker.id}`}</strong>
              <StatusBadge status={verified ? 'VERIFIED' : worker.verification_declined ? 'DECLINED' : 'UNVERIFIED'} />
            </div>
            <dl className="grid gap-4 rounded-lg bg-secondary p-4 sm:grid-cols-2">
              <Detail label={copy('CNIC number', 'شناختی کارڈ نمبر')}>
                <bdi>{worker.cnic_number}</bdi>
              </Detail>
              <Detail label={copy('Experience', 'تجربہ')}>
                {worker.years_experience != null && copy(`${worker.years_experience} years`, `${worker.years_experience} سال`)}
              </Detail>
              <Detail label={copy('Starting price', 'ابتدائی قیمت')}>{formatMoney(worker.starting_price)}</Detail>
              <Detail label={copy('Jobs completed', 'مکمل کام')}>{worker.jobs_completed}</Detail>
              <div className="sm:col-span-2">
                <Detail label={copy('Address', 'پتہ')}>
                  {worker.formatted_address || [worker.address_line, worker.city].filter(Boolean).join(', ')}
                </Detail>
              </div>
              <div className="sm:col-span-2">
                <Detail label={copy('About', 'تعارف')}>{worker.bio}</Detail>
              </div>
            </dl>
            <div className="flex flex-wrap gap-1.5">
              {(worker.categories || []).map((category) => (
                <Badge key={category.id} variant="outline">
                  {category.service_name}
                </Badge>
              ))}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={noteId}>
                {copy('Review note', 'جائزے کا نوٹ')}
                {verified ? ' *' : ''}
              </Label>
              <Textarea
                id={noteId}
                value={note}
                maxLength={500}
                required={verified}
                placeholder={copy('Saved to the audit log.', 'آڈٹ لاگ میں محفوظ ہوگا۔')}
                onChange={(event) => setNote(event.target.value)}
              />
            </div>
            <ErrorNotice error={action.error} />
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" disabled={action.busy} onClick={onClose}>
              {copy('Cancel', 'منسوخ کریں')}
            </Button>
            {!verified && !worker.verification_declined && <Button variant="destructive-outline" disabled={action.busy || trimmed.length < NOTE_MIN}
              onClick={async () => { if (await action.run(() => setWorkerVerification(worker.id, false, trimmed))) onDone() }}>
              {copy('Decline worker', 'ورکر کو مسترد کریں')}
            </Button>}
            <Button type="submit" variant={verified ? 'destructive' : 'default'} busy={action.busy} disabled={noteMissing}>
              {verified ? copy('Remove verification', 'تصدیق ہٹائیں') : copy('Verify worker', 'ورکر کی تصدیق کریں')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
