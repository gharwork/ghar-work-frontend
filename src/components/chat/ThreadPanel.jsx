import { useState } from 'react'
import { Ban, BriefcaseBusiness, Flag, Handshake, UserRound } from 'lucide-react'
import { useCopy, useUi } from '@/Ui.jsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatMoney } from '@/components/luxe/format.js'
import { chatError } from '@/components/market/chatError.js'
import { setThreadBlocked } from '@/marketApi.js'
import HireDialog from './HireDialog.jsx'
import ReportDialog from './ReportDialog.jsx'

const HIRE_STATUS = {
  PENDING_CONFIRMATION: ['Waiting for the professional to accept', 'ماہر کی منظوری کا انتظار'],
  IN_PROGRESS: ['Hired · work in progress', 'ہائر ہو گیا · کام جاری ہے'],
  CANCEL_REQUESTED: ['Cancellation requested', 'منسوخی کی درخواست'],
  DONE: ['Completed', 'مکمل'],
  CANCELLED: ['Cancelled', 'منسوخ'],
}

export default function ThreadPanel({ thread, user, onNavigate, onChanged }) {
  const copy = useCopy()
  const { notify } = useUi()
  const [dialog, setDialog] = useState(null)
  const [busy, setBusy] = useState(false)
  const customer = user.role_key === 'CUSTOMER'
  const hire = thread.hire
  const blocked = thread.status === 'BLOCKED'

  const toggleBlock = async () => {
    if (busy) return
    setBusy(true)
    try {
      await setThreadBlocked(thread.threadId, !blocked)
      notify(blocked ? copy('Conversation unblocked.', 'گفتگو ان بلاک ہو گئی۔') : copy('Conversation blocked.', 'گفتگو بلاک ہو گئی۔'))
      await onChanged()
    } catch (error) {
      notify(chatError(error, copy), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ui-scope grid gap-4 p-4">
      {thread.context && (
        <section className="grid gap-2 rounded-xl border bg-card p-4">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-primary uppercase">
            <BriefcaseBusiness className="size-4" aria-hidden="true" />
            {thread.context.type === 'job' ? copy('About this job', 'اس کام کے بارے میں') : copy('About this service', 'اس سروس کے بارے میں')}
          </span>
          <strong className="font-display text-lg font-bold tracking-tight">{thread.context.title}</strong>
          <span className="text-[13px] text-muted-foreground">
            {thread.context.service}
            {thread.context.price && ` · ${formatMoney(thread.context.price)}`}
          </span>
        </section>
      )}

      <section className="grid gap-3 rounded-xl border bg-card p-4">
        <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-primary uppercase">
          <Handshake className="size-4" aria-hidden="true" />
          {copy('Hire', 'ہائر')}
        </span>
        {hire ? (
          <>
            <strong className="font-display text-2xl font-bold tracking-tight">{formatMoney(hire.price)}</strong>
            <Badge variant={hire.active ? 'warning' : hire.status === 'DONE' ? 'success' : 'neutral'} className="justify-self-start">
              {copy(...HIRE_STATUS[hire.status])}
            </Badge>
            <Button variant="outline" onClick={() => onNavigate(`bookings/${hire.id}`)}>
              {copy('Open hire details', 'ہائر کی تفصیل کھولیں')}
            </Button>
          </>
        ) : (
          <p className="text-[13px] text-muted-foreground">
            {customer
              ? copy('Agree a price in chat, then hire here. The professional confirms and the work begins.', 'چیٹ میں قیمت طے کریں، پھر یہاں ہائر کریں۔ ماہر تصدیق کرے گا اور کام شروع ہوگا۔')
              : copy('When you agree a price, the customer hires you here.', 'قیمت طے ہونے پر کسٹمر آپ کو یہاں ہائر کرے گا۔')}
          </p>
        )}
        {customer && !hire?.active && !blocked && (
          <Button className="lx-sheen" onClick={() => setDialog('hire')}>
            <Handshake aria-hidden="true" />
            {hire ? copy('Hire again', 'دوبارہ ہائر کریں') : copy('Hire this professional', 'اس ماہر کو ہائر کریں')}
          </Button>
        )}
      </section>

      {customer && thread.peerProfileId && (
        <Button variant="outline" onClick={() => onNavigate(`worker/${thread.peerProfileId}`)}>
          <UserRound aria-hidden="true" />
          {copy('View profile', 'پروفائل دیکھیں')}
        </Button>
      )}

      <div className="grid gap-2 border-t pt-4">
        {(!blocked || thread.blockedByMe) && (
          <Button variant="ghost" busy={busy} onClick={toggleBlock}>
            {!busy && <Ban aria-hidden="true" />}
            {blocked ? copy('Unblock', 'ان بلاک کریں') : copy('Block', 'بلاک کریں')}
          </Button>
        )}
        <Button variant="ghost" className="text-destructive hover:bg-destructive-soft" onClick={() => setDialog('report')}>
          <Flag aria-hidden="true" />
          {copy('Report', 'رپورٹ کریں')}
        </Button>
      </div>

      {dialog === 'hire' && (
        <HireDialog
          thread={thread}
          onClose={() => setDialog(null)}
          onHired={async (booking) => {
            setDialog(null)
            await onChanged()
            onNavigate(`bookings/${booking.id}`)
          }}
        />
      )}
      {dialog === 'report' && (
        <ReportDialog
          thread={thread}
          onClose={() => setDialog(null)}
          onReported={async () => {
            setDialog(null)
            await onChanged()
          }}
        />
      )}
    </div>
  )
}
