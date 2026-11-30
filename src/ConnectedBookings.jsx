import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Clock3, MapPin, MessagesSquare } from 'lucide-react'
import * as jobs from './jobsApi.js'
import { BookingLocationPanel } from './BookingLocation.jsx'
import { PROPOSALS_ENABLED } from './config.js'
import { ErrorNotice, Field, PendingButton, useRemote } from './ApiUi.jsx'
import { EmptyState, Modal, PageHeading, PageSkeleton, useCopy, useUi } from './Ui.jsx'
import { dateTime, fullName, money, Pagination, RemoteList, StatusBadge, StatusFilter } from './JobsUi.jsx'
import { useUnsavedChanges } from './useUnsavedChanges.jsx'

export default function ConnectedBookings({ user, id, onNavigate, onProfile }) {
  if (!user) return <EmptyState title="Sign in to view bookings" />
  return id ? <BookingDetail id={id} user={user} onNavigate={onNavigate} onProfile={onProfile} /> : <BookingList user={user} onNavigate={onNavigate} />
}
function BookingChatButton({ user, booking, onNavigate }) {
  const copy = useCopy()
  if (!['CUSTOMER', 'WORKER'].includes(user.role_key) || !['IN_PROGRESS', 'CANCEL_REQUESTED', 'DONE', 'CANCELLED'].includes(booking.status)) return null
  return <button className="gw-button gw-secondary" onClick={() => onNavigate(`messages/${booking.id}`)}><MessagesSquare size={16} aria-hidden="true" />{copy('Open messages', 'پیغامات کھولیں')}</button>
}
function BookingList({ user, onNavigate }) {
  const copy = useCopy()
  const [status, setStatus] = useState(''), [page, setPage] = useState(1)
  const result = useRemote((signal) => jobs.listBookings({ status, page, page_size: 10 }, signal), [status, page])
  return <><PageHeading eyebrow={copy('FROM AGREEMENT TO DONE', 'معاہدے سے تکمیل تک')} title={user.role_key === 'ADMIN' ? copy('All bookings', 'تمام بکنگ') : copy('My bookings', 'میری بکنگ')} description={copy('Follow the work, confirmations and cancellation requests.', 'کام، تصدیق اور منسوخی کی درخواستیں دیکھیں۔')} />
    <div className="gw-job-filters"><StatusFilter value={status} onChange={(value) => { setStatus(value); setPage(1) }} values={['PENDING_CONFIRMATION', 'IN_PROGRESS', 'CANCEL_REQUESTED', 'DONE', 'CANCELLED']} /><button className="gw-button gw-secondary" onClick={result.retry}>{copy('Refresh', 'تازہ کریں')}</button>
      {user.role_key === 'ADMIN' && <button className="gw-button gw-primary" onClick={() => { setStatus('CANCEL_REQUESTED'); setPage(1) }}>{copy('Cancellation queue', 'منسوخی کی درخواستیں')}</button>}
    </div>
    <RemoteList result={result} empty={copy('No bookings found', 'کوئی بکنگ نہیں ملی')} description={PROPOSALS_ENABLED ? copy('Bookings appear when a customer approves a proposal.', 'کسٹمر کی تجویز منظور ہونے پر بکنگ یہاں آتی ہے۔') : copy('Your confirmed jobs will appear here.', 'آپ کے طے شدہ کام یہاں ظاہر ہوں گے۔')}>
      <div className="gw-job-grid">{result.data?.data.map((booking) => <article key={booking.id} className="gw-panel gw-job-card"><div className="gw-api-section-head"><h2>{copy('Booking', 'بکنگ')} #{booking.id}</h2><StatusBadge status={booking.status} /></div><p>{copy('Customer', 'کسٹمر')}: {fullName(booking.customer_profile)}</p><p>{copy('Worker', 'ورکر')}: {fullName(booking.worker_profile)}</p><strong className="gw-job-price">{money(booking.price_snapshot)}</strong><p className="gw-job-address">{booking.formatted_address}</p>{booking.waiting_hours != null && <p className="gw-job-waiting">{Number(booking.waiting_hours).toFixed(1)} {copy('hours awaiting cancellation decision', 'گھنٹے سے منسوخی کا فیصلہ زیر انتظار')}</p>}<button className="gw-button gw-primary" onClick={() => onNavigate(`bookings/${booking.id}`)}>{copy('View booking', 'بکنگ دیکھیں')}</button></article>)}</div>
      <Pagination pagination={result.data?.pagination} page={page} onPage={setPage} />
    </RemoteList></>
}
function BookingDetail({ id, user, onNavigate, onProfile }) {
  const copy = useCopy(), { notify } = useUi()
  const result = useRemote((signal) => jobs.getBooking(id, signal), [id])
  const actions = useRemote((signal) => jobs.getBookingActions(id, signal), [id])
  const [action, setAction] = useState(null), [busy, setBusy] = useState(false), [error, setError] = useState(null)
  const [reason, setReason] = useState(''), [note, setNote] = useState(''), [reopen, setReopen] = useState('true'), [decision, setDecision] = useState('APPROVE')
  const pending = useRef(false)
  useUnsavedChanges(false, busy)
  const labels = {
    accept: copy('Accept booking', 'بکنگ قبول کریں'), decline: copy('Decline booking', 'بکنگ مسترد کریں'),
    cancel: user.role_key === 'WORKER' ? copy('Request cancellation', 'منسوخی کی درخواست') : copy('Cancel / change worker', 'منسوخ کریں / ورکر بدلیں'),
    resolve_cancel_request: copy('Resolve cancellation', 'منسوخی کا فیصلہ'), complete: copy('Mark completed', 'مکمل کریں'),
  }
  const refresh = () => { result.retry(); actions.retry() }
  const status = result.data?.status
  useEffect(() => {
    if (!status || ['DONE', 'CANCELLED'].includes(status)) return
    const controller = new AbortController()
    let timer
    const poll = async () => {
      try {
        if (!document.hidden) {
          const next = await jobs.getBooking(id, controller.signal)
          if (!controller.signal.aborted && next.status !== status) { refresh(); return }
        }
      } catch {}
      if (!controller.signal.aborted) timer = setTimeout(poll, 6000)
    }
    timer = setTimeout(poll, 6000)
    return () => { controller.abort(); clearTimeout(timer) }
  }, [id, status])
  const execute = async (event) => {
    event.preventDefault()
    if (pending.current || !action) return
    if (action === 'cancel' && user.role_key === 'WORKER' && !reason.trim()) { setError(new Error('Enter the reason for your cancellation request.')); return }
    if (!actions.data?.includes(action)) { setError(new Error('This action is no longer available. Refresh the booking.')); return }
    const body = action === 'decline' ? { note: note.trim() } : action === 'cancel' ? { reason: reason.trim(), ...(user.role_key === 'CUSTOMER' ? { reopen_listing: reopen === 'true' } : {}) } : action === 'resolve_cancel_request' ? { decision, note: note.trim() } : undefined
    pending.current = true; setBusy(true); setError(null)
    try {
      const response = await jobs.bookingAction(id, action, body)
      const savedProfile = user.role_key === 'CUSTOMER' ? response.data.customer_profile : user.role_key === 'WORKER' ? response.data.worker_profile : null
      if (savedProfile?.user === user.id) onProfile(savedProfile)
      notify(response.message)
      setAction(null); refresh()
    } catch (failure) { setError(failure); if ([403, 404, 409].includes(failure.status)) refresh() }
    finally { pending.current = false; setBusy(false) }
  }
  if (result.loading) return <PageSkeleton />
  if (result.error) return <><ErrorNotice error={result.error} onRetry={refresh} /><button className="gw-button gw-secondary" onClick={() => onNavigate('bookings')}>{copy('Back to bookings', 'بکنگ پر واپس جائیں')}</button></>
  const booking = result.data
  const explanation = action === 'accept' ? copy('Confirm that you can take this job. The booking will move to In progress.', 'کام لینے کی تصدیق کریں۔ بکنگ جاری ہو جائے گی۔')
    : action === 'decline' ? copy('The job will reopen for another worker. No cancellation counter changes.', 'کام دوسرے ورکر کے لیے کھل جائے گا۔ منسوخی کا شمار تبدیل نہیں ہوگا۔')
    : action === 'complete' ? copy('Confirm the work is finished. This closes the job and increases completed jobs for both sides.', 'کام مکمل ہونے کی تصدیق کریں۔ کام بند اور دونوں کے مکمل کاموں میں شمار ہوگا۔')
    : action === 'resolve_cancel_request' ? copy('Approve to release this worker and reopen the job, or reject to continue the work.', 'منظور کرنے سے کام دوبارہ کھلے گا۔ مسترد کرنے سے کام جاری رہے گا۔')
    : user.role_key === 'WORKER' ? copy('Your request needs a customer or admin decision. The booking stays active until resolved.', 'آپ کی درخواست پر کسٹمر یا منتظم کا فیصلہ ضروری ہے۔')
    : copy('Choose whether to find a different worker or cancel the entire job.', 'دوسرا ورکر تلاش کریں یا پورا کام منسوخ کریں۔')
  return <><div className="gw-hire-page">
    <button className="gw-hire-back" onClick={() => onNavigate('bookings')}><ArrowLeft size={16} />{copy('Back to bookings', 'بکنگ پر واپس جائیں')}</button>
    <header className="gw-hire-heading"><h1>{copy('Booking details', 'بکنگ کی تفصیل')}</h1><span>#{booking.id}</span></header>
    <div className="gw-hire-columns">
    <section className="gw-panel gw-padded-panel gw-api-stack gw-hire-summary">
      <div className="gw-api-section-head"><div><span className="gw-hire-label">{copy('Agreed price', 'طے شدہ قیمت')}</span><strong className="gw-job-price">{money(booking.price_snapshot)}</strong></div><StatusBadge status={booking.status} /></div>
      {booking.formatted_address && <p className="gw-hire-address"><MapPin size={17} />{booking.formatted_address}</p>}
      <dl className="gw-hire-facts">
        <div><dt>{copy('Customer', 'کسٹمر')}</dt><dd>{fullName(booking.customer_profile)}</dd></div>
        <div><dt>{copy('Worker', 'ورکر')}</dt><dd>{fullName(booking.worker_profile)}</dd></div>
        <div><dt>{copy('Job listing', 'کام')}</dt><dd>#{booking.job_listing_id}</dd></div>
        {booking.confirmed_at && <div><dt>{copy('Confirmed', 'تصدیق')}</dt><dd>{dateTime(booking.confirmed_at)}</dd></div>}
        {booking.completed_at && <div><dt>{copy('Completed', 'مکمل')}</dt><dd>{dateTime(booking.completed_at)} {booking.completed_by && `(${booking.completed_by})`}</dd></div>}
      </dl>
      {booking.waiting_hours != null && <p className="gw-job-waiting">{Number(booking.waiting_hours).toFixed(1)} {copy('hours awaiting a cancellation decision', 'گھنٹے سے منسوخی کا فیصلہ زیر انتظار')}</p>}
      <div className="gw-api-actions"><BookingChatButton user={user} booking={booking} onNavigate={onNavigate} /><button className="gw-button gw-secondary" onClick={refresh}>{copy('Refresh booking', 'بکنگ تازہ کریں')}</button>{user.role_key === 'CUSTOMER' && <button className="gw-button gw-secondary" onClick={() => onNavigate(`jobs/${booking.job_listing_id}`)}>{PROPOSALS_ENABLED ? copy('View job & proposals', 'کام اور تجاویز دیکھیں') : copy('View job', 'کام دیکھیں')}</button>}</div>
      <ErrorNotice error={actions.error} onRetry={actions.retry} />
      {actions.loading ? <p role="status">{copy('Loading available actions...', 'اقدامات لوڈ ہو رہے ہیں...')}</p> : actions.data && <div className="gw-api-actions">{actions.data.map((key) => <button key={key} className={`gw-button ${['cancel', 'decline'].includes(key) ? 'gw-danger-outline' : 'gw-primary'}`} onClick={() => { setError(null); setReason(''); setNote(''); setReopen('true'); setDecision('APPROVE'); setAction(key) }}>{labels[key]}</button>)}{!actions.data.length && <p className="gw-api-muted">{copy('No actions are available for this booking.', 'اس بکنگ پر کوئی اقدام دستیاب نہیں۔')}</p>}</div>}
    </section>
    <div className="gw-hire-aside">
      {booking.status === 'IN_PROGRESS' && ['WORKER', 'CUSTOMER'].includes(user.role_key) && <BookingLocationPanel key={booking.id} booking={booking} worker={user.role_key === 'WORKER'} />}
      <section className="gw-panel gw-padded-panel"><h2><Clock3 size={19} />{copy('Status history', 'حالت کی تاریخ')}</h2>
        <ol className="gw-booking-timeline">{(booking.status_events || []).map((event) => <li key={event.id}>
          <div>{event.from_status && <><StatusBadge status={event.from_status} /><span aria-hidden="true"> &rarr; </span></>}<StatusBadge status={event.to_status} /></div>
          <time dateTime={event.created_at}>{dateTime(event.created_at)}</time>{event.note && <p>{event.note}</p>}
        </li>)}</ol>{!booking.status_events?.length && <p>{copy('No status history available.', 'حالت کی تاریخ دستیاب نہیں۔')}</p>}
      </section>
    </div></div></div>
    {action && <Modal title={labels[action]} onClose={() => { if (!busy) setAction(null) }}><form className="gw-padded-panel gw-api-form" onSubmit={execute}><p>{explanation}</p>
      {action === 'cancel' && <><Field label={copy('Reason', 'وجہ')} multiline rows={3} required={user.role_key === 'WORKER'} value={reason} disabled={busy} onChange={(event) => setReason(event.target.value)} />{user.role_key === 'CUSTOMER' && <fieldset className="gw-booking-options" disabled={busy}><legend>{copy('What happens to the job?', 'کام کے ساتھ کیا ہوگا؟')}</legend><label><input type="radio" name="reopen_listing" value="true" checked={reopen === 'true'} onChange={(event) => setReopen(event.target.value)} />{copy('Find another worker - reopen the job', 'دوسرا ورکر تلاش کریں - کام دوبارہ کھولیں')}</label><label><input type="radio" name="reopen_listing" value="false" checked={reopen === 'false'} onChange={(event) => setReopen(event.target.value)} />{copy('Cancel the entire job - counts as a cancelled job', 'پورا کام منسوخ کریں - منسوخ کام میں شمار')}</label></fieldset>}</>}
      {action === 'resolve_cancel_request' && <label className="gw-field"><span>{copy('Decision', 'فیصلہ')}</span><select value={decision} disabled={busy} onChange={(event) => setDecision(event.target.value)}><option value="APPROVE">{copy('Approve cancellation & reopen job', 'منسوخی منظور اور کام دوبارہ کھولیں')}</option><option value="REJECT">{copy('Reject cancellation & continue work', 'منسوخی مسترد اور کام جاری رکھیں')}</option></select></label>}
      {['decline', 'resolve_cancel_request'].includes(action) && <Field label={copy('Note (optional)', 'نوٹ (اختیاری)')} multiline rows={3} value={note} disabled={busy} onChange={(event) => setNote(event.target.value)} />}
      <ErrorNotice error={error} /><div className="gw-api-actions"><button className="gw-button gw-secondary" type="button" disabled={busy} onClick={() => setAction(null)}>{copy('Go back', 'واپس')}</button><PendingButton type="submit" className={`gw-button ${['cancel', 'decline'].includes(action) ? 'gw-danger' : 'gw-primary'}`} busy={busy} disabled={actions.loading || !actions.data?.includes(action)}>{copy('Confirm', 'تصدیق کریں')}</PendingButton></div>
    </form></Modal>}
  </>
}
