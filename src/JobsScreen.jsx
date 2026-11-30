import { useRef, useState } from 'react'
import * as jobs from './jobsApi.js'
import { ApiError } from './api.js'
import { PROPOSALS_ENABLED } from './config.js'
import { ErrorNotice, Field, PendingButton, useRemote } from './ApiUi.jsx'
import { EmptyState, Modal, PageHeading, PageSkeleton, useCopy, useUi } from './Ui.jsx'
import { JobCard, money, fullName, dateTime, Pagination, RemoteList, StatusBadge, StatusFilter } from './JobsUi.jsx'
import JobForm from './JobForm.jsx'
import { useUnsavedChanges } from './useUnsavedChanges.jsx'
import { requestNavigation } from './navigation.js'

export default function JobsScreen({ user, profile, onNavigate, onProfile, id, create, categoryId }) {
  if (!user) return <EmptyState title="Sign in to view jobs" />
  if (create && user.role_key === 'CUSTOMER' && user.can_post_jobs) return <><PageHeading eyebrow="YOUR NEXT PROJECT" title="Post a job" description={PROPOSALS_ENABLED ? 'Describe the work, set a budget and compare proposals from workers.' : 'Describe the work and set a budget. Verified professionals will message you in chat.'} /><section className="gw-panel gw-padded-panel"><JobForm profile={profile} categoryId={categoryId} onCancel={() => onNavigate('jobs')} onSaved={(job) => { onProfile(job.customer_profile); onNavigate(`jobs/${job.id}`) }} /></section></>
  if (id && user.role_key === 'CUSTOMER') return <CustomerJob canPost={user.can_post_jobs} id={id} onNavigate={onNavigate} onProfile={onProfile} />
  return <JobList user={user} profile={profile} onNavigate={onNavigate} />
}

function JobList({ user, profile, onNavigate }) {
  const copy = useCopy()
  const worker = user.role_key === 'WORKER'
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState({})
  const [draft, setDraft] = useState({ status: '', category: '', radius_km: '10', latitude: '', longitude: '' })
  const [selected, setSelected] = useState(null)
  const [filterError, setFilterError] = useState(null)
  const result = useRemote((signal) => jobs.listJobs(user.role_key, { ...filters, page, page_size: 10 }, signal), [user.role_key, filters, page])
  const change = (key, value) => setDraft((current) => ({ ...current, [key]: value }))
  const apply = (event) => {
    event.preventDefault(); setFilterError(null)
    if (worker) {
      if (!Number.isFinite(Number(draft.radius_km)) || Number(draft.radius_km) <= 0) { setFilterError(new Error('Enter a search radius greater than zero.')); return }
      const lat = draft.latitude, lng = draft.longitude
      if ((lat === '') !== (lng === '') || (lat !== '' && (!Number.isFinite(Number(lat)) || Math.abs(Number(lat)) > 90 || !Number.isFinite(Number(lng)) || Math.abs(Number(lng)) > 180))) { setFilterError(new Error('Enter valid latitude and longitude together.')); return }
      setFilters({ category: draft.category, radius_km: draft.radius_km, latitude: lat, longitude: lng })
    } else setFilters({ status: draft.status, ...(user.role_key === 'ADMIN' ? { category: draft.category } : {}) })
    setPage(1)
  }
  return <>
    <PageHeading eyebrow={copy(worker ? 'WORK NEAR YOU' : 'YOUR HOME PROJECTS', worker ? 'آپ کے قریب کام' : 'گھر کے کام')} title={worker ? copy('Find jobs', 'کام تلاش کریں') : user.role_key === 'ADMIN' ? copy('All job listings', 'تمام کام') : copy('My jobs', 'میرے کام')} description={worker ? copy('Open jobs in your service categories, ordered by distance.', 'آپ کی سروسز میں کھلے کام، فاصلے کے مطابق۔') : copy('Follow your posted jobs. Verified professionals message you in chat, and open jobs stay listed for 14 days.', 'اپنے پوسٹ کیے گئے کام دیکھیں۔ تصدیق شدہ ماہرین چیٹ میں پیغام بھیجتے ہیں اور کھلے کام 14 دن تک نظر آتے ہیں۔')}>
      {user.role_key === 'CUSTOMER' && user.can_post_jobs && <button className="gw-button gw-primary" onClick={() => onNavigate('jobs/new')}>{copy('Post a job', 'کام درج کریں')}</button>}
    </PageHeading>
    {worker && (profile?.latitude == null || profile?.longitude == null) && <div className="gw-notice"><p>{copy('Add your profile location or enter search coordinates below to find nearby jobs.', 'قریبی کام کے لیے پروفائل میں مقام درج کریں یا نیچے مقام کے اعداد دیں۔')}</p><button className="gw-button gw-secondary" onClick={() => onNavigate('account')}>{copy('Edit my location', 'میرا مقام تبدیل کریں')}</button></div>}
    <form className="gw-panel gw-padded-panel gw-api-form" onSubmit={apply}><div className="gw-job-filters">
      {!worker && <StatusFilter value={draft.status} onChange={(value) => change('status', value)} values={['PENDING_REVIEW', 'OPEN', 'DECLINED', 'ASSIGNED', 'CLOSED', 'CANCELLED']} />}
      {worker && <><label className="gw-field"><span>{copy('Service', 'سروس')}</span><select value={draft.category} onChange={(event) => change('category', event.target.value)}><option value="">{copy('All my services', 'میری تمام سروسز')}</option>{profile?.categories?.map((category) => <option key={category.id} value={category.service_key}>{category.service_name}</option>)}</select></label>
        <Field label={copy('Search radius (km)', 'تلاش کا دائرہ (کلومیٹر)')} type="number" min="0.1" step="any" required value={draft.radius_km} onChange={(event) => change('radius_km', event.target.value)} />
        <Field label={copy('Latitude (optional)', 'عرض بلد (اختیاری)')} type="number" step="any" min={-90} max={90} value={draft.latitude} onChange={(event) => change('latitude', event.target.value)} />
        <Field label={copy('Longitude (optional)', 'طول بلد (اختیاری)')} type="number" step="any" min={-180} max={180} value={draft.longitude} onChange={(event) => change('longitude', event.target.value)} />
      </>}
      {user.role_key === 'ADMIN' && <Field label={copy('Service key (optional)', 'سروس (اختیاری)')} value={draft.category} onChange={(event) => change('category', event.target.value)} />}
    </div><ErrorNotice error={filterError} /><div className="gw-api-actions"><button className="gw-button gw-primary" type="submit">{copy('Apply filters', 'فلٹر لگائیں')}</button><button className="gw-button gw-secondary" type="button" onClick={() => { setFilters({}); setDraft({ status: '', category: '', radius_km: '10', latitude: '', longitude: '' }); setPage(1); setFilterError(null) }}>{copy('Reset', 'ری سیٹ')}</button><button type="button" className="gw-button gw-secondary" onClick={result.retry}>{copy('Refresh', 'تازہ کریں')}</button></div></form>
    <RemoteList result={result} empty={copy('No matching jobs', 'کوئی کام نہیں ملا')} description={copy(worker ? 'Try a wider radius or another service.' : 'Your jobs appear here. Try changing your filters.', worker ? 'دائرہ بڑھائیں یا دوسری سروس منتخب کریں۔' : 'آپ کے کام یہاں دکھائی دیں گے۔ فلٹر تبدیل کر کے دیکھیں۔')}>
      <div className="gw-job-grid">{result.data?.data.map((job) => <JobCard key={job.id} job={job} onOpen={user.role_key === 'CUSTOMER' ? () => onNavigate(`jobs/${job.id}`) : () => setSelected(job)}><button className="gw-button gw-secondary" onClick={user.role_key === 'CUSTOMER' ? () => onNavigate(`jobs/${job.id}`) : () => setSelected(job)}>{worker && PROPOSALS_ENABLED ? copy('View & propose', 'دیکھیں اور تجویز دیں') : copy('View details', 'تفصیل دیکھیں')}</button></JobCard>)}</div>
      <Pagination pagination={result.data?.pagination} page={page} onPage={setPage} />
    </RemoteList>
    {selected && <Modal title={selected.title} wide onClose={() => requestNavigation(() => setSelected(null))}><div className="gw-padded-panel gw-api-stack"><JobCard job={selected} />{worker && PROPOSALS_ENABLED ? <ProposalForm job={selected} onDone={() => { setSelected(null); onNavigate('proposals') }} onCancel={() => setSelected(null)} /> : <p>{copy('Customer', 'کسٹمر')}: {fullName(selected.customer_profile)}</p>}</div></Modal>}
  </>
}

function ProposalForm({ job, onDone, onCancel }) {
  const copy = useCopy()
  const { notify } = useUi()
  const [values, setValues] = useState({ quoted_price: '', message: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const pending = useRef(false)
  const guard = useUnsavedChanges(!!values.quoted_price || !!values.message, busy)
  const submit = async (event) => {
    event.preventDefault()
    if (pending.current) return
    if (!/^\d+(\.\d{1,2})?$/.test(values.quoted_price) || Number(values.quoted_price) > 99999999.99) { setError(new ApiError('Enter a valid price.', 400, { quoted_price: ['Use a non-negative amount with up to two decimals.'] })); return }
    pending.current = true; setBusy(true); setError(null)
    try { const response = await jobs.sendProposal(job.id, { quoted_price: values.quoted_price, message: values.message.trim() }); guard.saved.current = true; notify(response.message); onDone() }
    catch (failure) { setError(failure) }
    finally { pending.current = false; setBusy(false) }
  }
  return <><form className="gw-api-form" onSubmit={submit}><h3>{copy('Send your proposal', 'اپنی تجویز بھیجیں')}</h3><Field name="quoted_price" label={copy('Your price for the whole job (PKR)', 'پورے کام کی قیمت (روپے)')} required inputMode="decimal" value={values.quoted_price} error={error?.fields?.quoted_price} disabled={busy} onChange={(event) => setValues({ ...values, quoted_price: event.target.value })} /><Field name="message" label={copy('Message & availability', 'پیغام اور دستیابی')} multiline rows={4} value={values.message} disabled={busy} onChange={(event) => setValues({ ...values, message: event.target.value })} /><ErrorNotice error={error} /><div className="gw-api-actions"><PendingButton type="submit" className="gw-button gw-primary" busy={busy}>{copy('Send proposal', 'تجویز بھیجیں')}</PendingButton><button type="button" className="gw-button gw-secondary" disabled={busy} onClick={() => guard.navigate(onCancel)}>{copy('Cancel', 'منسوخ کریں')}</button></div></form>{guard.dialog}</>
}

function CustomerJob({ canPost, id, onNavigate, onProfile }) {
  const copy = useCopy()
  const { notify } = useUi()
  const result = useRemote((signal) => jobs.getJob(id, signal), [id])
  const [page, setPage] = useState(1)
  const proposals = useRemote((signal) => PROPOSALS_ENABLED ? jobs.listJobProposals(id, { page, page_size: 10 }, signal) : Promise.resolve({ data: [], pagination: null }), [id, page])
  const [editing, setEditing] = useState(false)
  const [action, setAction] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const pending = useRef(false)
  const mutationGuard = useUnsavedChanges(false, busy)
  const execute = async () => {
    if (pending.current || !action) return
    pending.current = true; setBusy(true); setError(null)
    try {
      const response = action.type === 'approve' ? await jobs.approveProposal(action.proposal.id) : await jobs.cancelJob(id)
      onProfile(response.data.customer_profile)
      notify(response.message)
      setAction(null)
      if (action.type === 'approve') {
        mutationGuard.saved.current = true
        onNavigate(`bookings/${response.data.id}`)
      }
      else { result.retry(); proposals.retry() }
    } catch (failure) { setError(failure); if (failure.status === 409) { result.retry(); proposals.retry() } }
    finally { pending.current = false; setBusy(false) }
  }
  if (result.loading) return <PageSkeleton />
  if (result.error) return <><ErrorNotice error={result.error} onRetry={result.retry} /><button className="gw-button gw-secondary" onClick={() => onNavigate('jobs')}>{copy('Back to jobs', 'کام پر واپس جائیں')}</button></>
  const job = result.data
  return <><PageHeading eyebrow={`JOB #${job.id}`} title={job.title} description={job.formatted_address}><div className="gw-api-actions"><button className="gw-button gw-secondary" onClick={() => onNavigate('jobs')}>{copy('Back to jobs', 'کام پر واپس جائیں')}</button>{canPost && <button className="gw-button gw-primary" onClick={() => onNavigate('jobs/new')}>{copy('Post another job', 'ایک اور کام پوسٹ کریں')}</button>}</div></PageHeading>
    {editing && canPost ? <section className="gw-panel gw-padded-panel"><JobForm job={job} onCancel={() => setEditing(false)} onSaved={(saved) => { onProfile(saved.customer_profile); setEditing(false); result.retry(); notify(copy('Job updated.', 'کام تبدیل ہو گیا۔')) }} /></section> : <JobCard job={job}><button className="gw-button gw-secondary" onClick={() => { result.retry(); proposals.retry() }}>{copy('Refresh', 'تازہ کریں')}</button>{canPost && ['OPEN', 'PENDING_REVIEW', 'DECLINED'].includes(job.status) && <button className="gw-button gw-primary" onClick={() => setEditing(true)}>{copy('Edit job', 'کام تبدیل کریں')}</button>}{['PENDING_REVIEW', 'DECLINED', 'OPEN', 'ASSIGNED'].includes(job.status) && <button className="gw-button gw-danger-outline" onClick={() => { setError(null); setAction({ type: 'cancel' }) }}>{copy('Cancel whole job', 'پورا کام منسوخ کریں')}</button>}<button className="gw-button gw-secondary" onClick={() => onNavigate('bookings')}>{copy('My bookings', 'میری بکنگ')}</button></JobCard>}
    {PROPOSALS_ENABLED && <section className="gw-api-stack"><h2>{copy('Worker proposals', 'ورکر کی تجاویز')}</h2><RemoteList result={proposals} empty={copy('No proposals yet', 'ابھی کوئی تجویز نہیں')} description={copy('Worker proposals will appear here.', 'ورکر کی تجاویز یہاں ظاہر ہوں گی۔')}><div className="gw-job-grid">{proposals.data?.data.map((proposal) => <article className="gw-panel gw-job-card" key={proposal.id}><div className="gw-api-section-head"><h3>{fullName(proposal.worker_profile)}</h3><StatusBadge status={proposal.status} /></div><p className="gw-job-price">{money(proposal.quoted_price)}</p><p className="gw-job-description">{proposal.message}</p><p className="gw-api-muted">{proposal.worker_profile?.jobs_completed ?? '-'} {copy('jobs completed', 'مکمل کام')} / {proposal.worker_profile?.years_experience ?? 0} {copy('years experience', 'سال تجربہ')}</p><div className="gw-api-actions"><button className="gw-button gw-secondary" onClick={() => onNavigate(`worker/${proposal.worker_profile.id}`)}>{copy('View worker', 'ورکر دیکھیں')}</button>{proposal.status === 'PENDING' && job.status === 'OPEN' && <button className="gw-button gw-primary" onClick={() => { setError(null); setAction({ type: 'approve', proposal }) }}>{copy('Approve proposal', 'تجویز منظور کریں')}</button>}</div></article>)}</div><Pagination pagination={proposals.data?.pagination} page={page} onPage={setPage} /></RemoteList></section>}
    {action && <Modal title={action.type === 'approve' ? copy('Choose this worker?', 'اس ورکر کو منتخب کریں؟') : copy('Cancel the whole job?', 'پورا کام منسوخ کریں؟')} onClose={() => { if (!busy) setAction(null) }}><div className="gw-padded-panel gw-api-stack"><p>{action.type === 'approve' ? copy(`A booking at ${money(action.proposal.quoted_price)} will be created for ${fullName(action.proposal.worker_profile)}, awaiting their confirmation.`, 'بکنگ بن جائے گی اور ورکر کی تصدیق کا انتظار ہوگا۔') : PROPOSALS_ENABLED ? copy('The listing, its active booking and pending proposals will be cancelled. This counts as a cancelled job.', 'کام، فعال بکنگ اور باقی تجاویز منسوخ ہو جائیں گی۔') : copy('The listing and its active booking will be cancelled. This counts as a cancelled job.', 'کام اور فعال بکنگ منسوخ ہو جائیں گی۔ یہ منسوخ کام میں شمار ہوگا۔')}</p><ErrorNotice error={error} /><div className="gw-api-actions"><button className="gw-button gw-secondary" disabled={busy} onClick={() => setAction(null)}>{copy('Go back', 'واپس')}</button><PendingButton className={`gw-button ${action.type === 'approve' ? 'gw-primary' : 'gw-danger'}`} busy={busy} onClick={execute}>{copy('Confirm', 'تصدیق کریں')}</PendingButton></div></div></Modal>}
  </>
}

export function MyProposals() {
  const copy = useCopy(), { notify } = useUi()
  const [status, setStatus] = useState(''), [page, setPage] = useState(1)
  const result = useRemote((signal) => jobs.listMyProposals({ status, page, page_size: 10 }, signal), [status, page])
  const [selected, setSelected] = useState(null), [busy, setBusy] = useState(false), [error, setError] = useState(null)
  const pending = useRef(false)
  useUnsavedChanges(false, busy)
  const withdraw = async () => {
    if (pending.current) return
    pending.current = true; setBusy(true); setError(null)
    try { const response = await jobs.withdrawProposal(selected.id); notify(response.message); setSelected(null); result.retry() }
    catch (failure) { setError(failure); if (failure.status === 409) result.retry() }
    finally { pending.current = false; setBusy(false) }
  }
  return <><PageHeading eyebrow={copy('YOUR OFFERS', 'آپ کی پیشکشیں')} title={copy('My proposals', 'میری تجاویز')} description={copy('Track your prices and the customer decisions.', 'اپنی قیمتیں اور کسٹمر کے فیصلے دیکھیں۔')} /><div className="gw-job-filters"><StatusFilter value={status} onChange={(value) => { setStatus(value); setPage(1) }} values={['PENDING', 'ACCEPTED', 'REJECTED', 'WITHDRAWN']} /><button className="gw-button gw-secondary" onClick={result.retry}>{copy('Refresh', 'تازہ کریں')}</button></div>
    <RemoteList result={result} empty={copy('No proposals yet', 'ابھی کوئی تجویز نہیں')} description={copy('Find an open job and send your first proposal.', 'کھلا کام تلاش کریں اور پہلی تجویز دیں۔')}><div className="gw-job-grid">{result.data?.data.map((proposal) => <article className="gw-panel gw-job-card" key={proposal.id}><div className="gw-api-section-head"><h2>{copy('Job', 'کام')} #{proposal.job_listing_id}</h2><StatusBadge status={proposal.status} /></div><strong className="gw-job-price">{money(proposal.quoted_price)}</strong><p className="gw-job-description">{proposal.message}</p><p className="gw-api-muted">{dateTime(proposal.created_at)}</p>{proposal.status === 'PENDING' && <button className="gw-button gw-danger-outline" onClick={() => { setSelected(proposal); setError(null) }}>{copy('Withdraw proposal', 'تجویز واپس لیں')}</button>}</article>)}</div><Pagination pagination={result.data?.pagination} page={page} onPage={setPage} /></RemoteList>
    {selected && <Modal title={copy('Withdraw this proposal?', 'یہ تجویز واپس لیں؟')} onClose={() => { if (!busy) setSelected(null) }}><div className="gw-padded-panel gw-api-stack"><p>{copy('You can withdraw while the job is still open. You cannot send another proposal for the same listing.', 'کھلے کام سے تجویز واپس لے سکتے ہیں۔ اسی کام پر دوسری تجویز نہیں بھیج سکتے۔')}</p><ErrorNotice error={error} /><PendingButton busy={busy} className="gw-button gw-danger" onClick={withdraw}>{copy('Confirm withdrawal', 'واپس لینے کی تصدیق')}</PendingButton></div></Modal>}
  </>
}
