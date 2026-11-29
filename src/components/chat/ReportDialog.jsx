import { useId, useState } from 'react'
import { ErrorNotice } from '@/ApiUi.jsx'
import { useCopy, useUi } from '@/Ui.jsx'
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
import { Label, NativeSelect, Textarea } from '@/components/ui/input'
import { reportThread } from '@/marketApi.js'

const DETAILS_MAX = 500

export default function ReportDialog({ thread, onClose, onReported }) {
  const copy = useCopy()
  const { notify } = useUi()
  const id = useId()
  const [reason, setReason] = useState('SPAM')
  const [details, setDetails] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const reasons = [
    ['SPAM', copy('Spam or unwanted offers', 'اسپام یا غیر ضروری پیشکش')],
    ['ABUSE', copy('Abusive or rude behaviour', 'بدتمیزی یا نازیبا رویہ')],
    ['FRAUD', copy('Fraud or scam', 'دھوکہ دہی')],
    ['OTHER', copy('Something else', 'کچھ اور')],
  ]

  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      await reportThread(thread.threadId, { reason, details: details.trim() })
      notify(copy('Report sent. This conversation is now blocked.', 'رپورٹ بھیج دی گئی۔ یہ گفتگو اب بلاک ہے۔'))
      onReported()
    } catch (failure) {
      setError(
        failure.status === 409
          ? { message: copy('You already reported this conversation today.', 'آپ آج اس گفتگو کی رپورٹ کر چکے ہیں۔') }
          : failure
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent closeLabel={copy('Close dialog', 'ڈائیلاگ بند کریں')}>
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-bold tracking-tight">
              {copy(`Report ${thread.name}`, `${thread.name} کی رپورٹ کریں`)}
            </DialogTitle>
            <DialogDescription>
              {copy(
                'Our team reviews every report. Messages stay encrypted, so describe what happened. The conversation will be blocked.',
                'ہماری ٹیم ہر رپورٹ دیکھتی ہے۔ پیغامات محفوظ رہتے ہیں، اس لیے واقعہ بیان کریں۔ گفتگو بلاک ہو جائے گی۔'
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-reason`}>{copy('Reason', 'وجہ')}</Label>
              <NativeSelect id={`${id}-reason`} value={reason} onChange={(event) => setReason(event.target.value)}>
                {reasons.map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-details`}>{copy('What happened? (optional)', 'کیا ہوا؟ (اختیاری)')}</Label>
              <Textarea
                id={`${id}-details`}
                rows={4}
                maxLength={DETAILS_MAX}
                value={details}
                onChange={(event) => setDetails(event.target.value)}
              />
            </div>
            <ErrorNotice error={error} />
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" disabled={busy} onClick={onClose}>
              {copy('Cancel', 'منسوخ کریں')}
            </Button>
            <Button type="submit" variant="destructive" busy={busy}>
              {copy('Send report', 'رپورٹ بھیجیں')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
