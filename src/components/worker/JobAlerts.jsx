import { Bell } from 'lucide-react'
import { useEffect, useState } from 'react'
import { request } from '@/api.js'
import { ErrorNotice } from '@/ApiUi.jsx'
import { Modal, useCopy } from '@/Ui.jsx'
import { getDeviceSubscription, supportsPush, turnOffJobPush, turnOnJobPush } from '@/jobPush.js'
import Pagination from '@/components/admin/shared/Pagination.jsx'

export default function JobAlerts({ role = 'WORKER', profile, onNavigate }) {
  const copy = useCopy()
  const worker = role === 'WORKER'
  const path = worker ? '/worker/job-alerts/' : '/customer/job-alerts/'
  const [open, setOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [revision, setRevision] = useState(0)
  const [subscribed, setSubscribed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [hint, setHint] = useState('')
  useEffect(() => {
    let active = true
    getDeviceSubscription().then(value => { if (active) setSubscribed(Boolean(value)) }).catch(() => {})
    return () => { active = false }
  }, [open])
  useEffect(() => {
    let controller
    const refresh = async () => {
      if (document.hidden) return
      controller?.abort()
      const current = new AbortController()
      controller = current
      try {
        const next = await request(path + '?page=' + page, { auth: true, signal: current.signal })
        if (!current.signal.aborted) { setResult(next); setError(null) }
      } catch (failure) {
        if (!current.signal.aborted) {
          if (failure.status === 404 && page > 1) setPage(1)
          else setError(failure)
        }
      }
    }
    refresh()
    const timer = setInterval(refresh, 15000)
    document.addEventListener('visibilitychange', refresh)
    return () => { controller?.abort(); clearInterval(timer); document.removeEventListener('visibilitychange', refresh) }
  }, [open, page, revision, path])
  const toggle = async () => {
    setBusy(true)
    setHint('')
    try {
      if (subscribed) { await turnOffJobPush(role); setSubscribed(false) }
      else {
        const enabled = await turnOnJobPush(result.push_key, role)
        setSubscribed(enabled)
        if (!enabled) setHint(copy('Allow notifications in your browser settings to receive device alerts.', 'ڈیوائس پر اطلاع کے لیے براؤزر میں اجازت دیں۔'))
      }
    } catch {
      setHint(copy('Device alerts could not be updated. Please try again.', 'اطلاعات تبدیل نہیں ہو سکیں۔ دوبارہ کوشش کریں۔'))
    } finally { setBusy(false) }
  }
  const visit = async item => {
    try {
      await request(path + item.id + '/read/', { auth: true, method: 'POST' })
      setResult(current => current && ({
        ...current, unread: Math.max(0, current.unread - Number(current.data.some(row => row.id === item.id && !row.read))),
        data: current.data.map(row => row.id === item.id ? { ...row, read: true } : row),
      }))
      setOpen(false)
      onNavigate(item.worker_profile ? 'worker/' + item.worker_profile : 'jobs/' + item.job)
    } catch (failure) { setError(failure) }
  }
  return <>
    <button type="button" className="gw-icon-button gw-job-bell" aria-label={copy(worker ? 'Job alerts' : 'Notifications', 'اطلاعات') + (result?.unread ? ' (' + result.unread + ')' : '')}
      aria-haspopup="dialog" onClick={() => { setPage(1); setOpen(true) }}>
      <Bell size={19} aria-hidden="true" />{result?.unread > 0 && <b>{result.unread > 99 ? '99+' : result.unread}</b>}
    </button>
    {open && <Modal title={copy('Notifications', 'اطلاعات')} onClose={() => setOpen(false)}>
      <div className="gw-api-stack gw-padded-panel">
        {worker && (profile?.latitude == null || profile?.longitude == null) && <p>{copy('Add a map pin to your profile to receive nearby job alerts.', 'قریبی کام کی اطلاع کے لیے پروفائل میں نقشے پر مقام منتخب کریں۔')}</p>}
        {supportsPush() && (result?.push_key || subscribed) && <button className="gw-button gw-secondary" disabled={busy} onClick={toggle}>
          {subscribed ? copy('Turn off device alerts', 'ڈیوائس کی اطلاعات بند کریں') : copy('Enable device alerts', 'ڈیوائس کی اطلاعات فعال کریں')}
        </button>}
        {hint && <p role="status">{hint}</p>}
        <ErrorNotice error={error} onRetry={() => setRevision(value => value + 1)} />
        {!result && !error && <p role="status">{copy('Loading alerts…', 'اطلاعات لوڈ ہو رہی ہیں…')}</p>}
        {result && !result.data.length && <p>{worker
          ? copy('Nearby jobs that match your services will appear here.', 'آپ کی سروسز کے قریبی نئے کام یہاں دکھائی دیں گے۔')
          : copy('New professionals who match your open jobs will appear here.', 'آپ کے کاموں سے مطابقت رکھنے والے نئے ماہرین یہاں دکھائی دیں گے۔')}</p>}
        {result?.data.map(item => <button className="gw-job-alert" key={item.id} onClick={() => visit(item)}>
          <strong>{item.worker_name || item.title}</strong>
          <span>{item.worker_profile ? item.title : item.category} · {item.distance_km} km{item.read ? '' : copy(' · New', ' · نیا')}</span>
        </button>)}
        {result?.pagination?.total_pages > 1 && <Pagination page={page} pagination={result.pagination} onPage={setPage} />}
      </div>
    </Modal>}
  </>
}
