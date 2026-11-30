import { useCopy, EmptyState, PageSkeleton } from './Ui.jsx'
import { ErrorNotice } from './ApiUi.jsx'

export const fullName = (profile) => [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || 'Member'
export const money = (value) => value == null || value === '' ? 'Not specified' : `PKR ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 2 }).format(Number(value))}`
export const dateTime = (value) => value && !Number.isNaN(Date.parse(value)) ? new Intl.DateTimeFormat('en-PK', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '-'
export const statuses = {
  PENDING_REVIEW: ['Pending review', 'زیر جائزہ'], DECLINED: ['Declined', 'مسترد'],
  OPEN: ['Open', 'کھلا'], ASSIGNED: ['Assigned', 'ورکر منتخب'], CLOSED: ['Closed', 'مکمل'], CANCELLED: ['Cancelled', 'منسوخ'],
  PENDING: ['Pending', 'زیر انتظار'], ACCEPTED: ['Accepted', 'منظور'], REJECTED: ['Rejected', 'مسترد'], WITHDRAWN: ['Withdrawn', 'واپس لیا'],
  PENDING_CONFIRMATION: ['Awaiting worker', 'ورکر کی تصدیق کا انتظار'], IN_PROGRESS: ['In progress', 'جاری'], CANCEL_REQUESTED: ['Cancellation requested', 'منسوخی کی درخواست'], DONE: ['Completed', 'مکمل'],
}
export function StatusBadge({ status }) {
  const copy = useCopy()
  return <span className={`gw-job-status status-${status?.toLowerCase()}`}>{copy(...(statuses[status] || [status || '-']))}</span>
}
export function StatusFilter({ value, onChange, values, label }) {
  const copy = useCopy()
  return <label className="gw-field"><span>{label || copy('Status', 'حالت')}</span><select value={value} onChange={(event) => onChange(event.target.value)}><option value="">{copy('All statuses', 'تمام حالتیں')}</option>{values.map((status) => <option key={status} value={status}>{copy(...statuses[status])}</option>)}</select></label>
}
export function Pagination({ pagination, page, onPage }) {
  const copy = useCopy()
  if (!pagination) return null
  return <nav className="gw-api-pagination" aria-label={copy('Pagination', 'صفحات')}>
    <span>{copy(`Page ${pagination.current_page || page} of ${Math.max(1, pagination.total_pages || 1)} - ${pagination.count} results`, `صفحہ ${page}، کل ${pagination.count} نتائج`)}</span>
    <div className="gw-api-actions"><button className="gw-button gw-secondary" disabled={!pagination.previous || page <= 1} onClick={() => onPage(page - 1)}>{copy('Previous', 'پچھلا')}</button><button className="gw-button gw-secondary" disabled={!pagination.next} onClick={() => onPage(page + 1)}>{copy('Next', 'اگلا')}</button></div>
  </nav>
}
export function RemoteList({ result, children, empty, description, action, onAction }) {
  const copy = useCopy()
  if (result.loading) return <PageSkeleton />
  if (result.error) return <ErrorNotice error={result.error} onRetry={result.retry} />
  if (!result.data?.data?.length) return <><EmptyState title={empty || copy('No records yet', 'ابھی کوئی ریکارڈ نہیں')} description={description} action={action} onAction={onAction} />{children}</>
  return children
}
export function ProfileMetrics({ profile, worker = false }) {
  const copy = useCopy()
  const keys = worker ? ['jobs_completed', 'jobs_cancelled'] : ['jobs_posted', 'jobs_completed', 'jobs_cancelled']
  const labels = { jobs_posted: copy('Jobs posted', 'درج کام'), jobs_completed: copy('Jobs completed', 'مکمل کام'), jobs_cancelled: copy('Jobs cancelled', 'منسوخ کام') }
  return <dl className="gw-job-metrics">{keys.map((key) => <div className="gw-panel" key={key}><dt>{labels[key]}</dt><dd>{profile?.[key] ?? '-'}</dd></div>)}</dl>
}
export function JobCard({ job, children, onOpen }) {
  const copy = useCopy()
  return <article className="gw-panel gw-job-card"><div className="gw-api-section-head"><span className="gw-eyebrow">{job.service_category?.service_name}</span><StatusBadge status={job.status} /></div>
    <h2>{onOpen ? <button className="gw-job-title" onClick={onOpen}>{job.title}</button> : job.title}</h2>
    <p className="gw-job-description">{job.description || copy('No additional description.', 'مزید تفصیل نہیں۔')}</p>
    <p className="gw-job-address">{job.formatted_address}</p><div className="gw-job-meta"><strong>{money(job.budget)}</strong>{job.distance_km != null && <span>{Number(job.distance_km).toFixed(1)} km {copy('away', 'دور')}</span>}<span>{dateTime(job.created_at)}</span></div>
    {children && <div className="gw-api-actions">{children}</div>}
  </article>
}
