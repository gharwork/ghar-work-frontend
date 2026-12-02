import { useRef, useState } from 'react'
import { listCategories, ApiError } from './api.js'
import { saveJob } from './jobsApi.js'
import { ErrorNotice, Field, PendingButton, useRemote } from './ApiUi.jsx'
import { useCopy } from './Ui.jsx'
import LocationField from './LocationField.jsx'
import { locationValues, locationErrors, locationKeys } from './location.js'
import { useUnsavedChanges } from './useUnsavedChanges.jsx'

export default function JobForm({ job, profile, categoryId, onSaved, onCancel }) {
  const copy = useCopy()
  const categories = useRemote(listCategories)
  const [initial] = useState(() => ({
    title: job?.title || '', description: job?.description || '',
    service_category: String(job?.service_category?.id ?? job?.service_category ?? categoryId ?? ''),
    budget: job?.budget == null ? '' : String(job.budget),
    ...locationValues(job || profile),
    formatted_address: job ? job.formatted_address || '' :
      profile?.formatted_address || [profile?.address_line, profile?.city].filter(Boolean).join(', '),
  }))
  const [values, setValues] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const pending = useRef(false)
  const guard = useUnsavedChanges(JSON.stringify(values) !== JSON.stringify(initial), busy)
  const change = (key, value) => { setValues((current) => ({ ...current, [key]: value })); setError(null) }
  const submit = async (event) => {
    event.preventDefault()
    if (pending.current) return
    const fields = locationErrors(values, true)
    if (!values.title.trim()) fields.title = 'Enter a job title.'
    if (!values.service_category || !categories.data?.some((category) => category.id === Number(values.service_category))) fields.service_category = 'Choose an available service.'
    if (values.budget !== '' && (!/^\d+(\.\d{1,2})?$/.test(String(values.budget)) || Number(values.budget) > 99999999.99)) fields.budget = 'Enter a non-negative budget with up to two decimal places.'
    if (Object.keys(fields).length) { setError(new ApiError('Please check the highlighted fields.', 400, fields)); return }
    const payload = {}
    const locationChanged = locationKeys.some(key => values[key] !== initial[key])
    for (const [key, raw] of Object.entries(values)) {
      const sendLocation = locationChanged && locationKeys.includes(key)
      if (job && !sendLocation && JSON.stringify(raw) === JSON.stringify(initial[key])) continue
      payload[key] = key === 'service_category' ? Number(raw) : key === 'budget' ? (raw === '' ? null : String(raw)) : typeof raw === 'string' ? raw.trim() : raw
    }
    pending.current = true; setBusy(true); setError(null)
    try {
      const response = Object.keys(payload).length ? await saveJob(payload, job?.id) : { data: job }
      guard.saved.current = true
      onSaved(response.data)
    } catch (failure) { setError(failure) }
    finally { pending.current = false; setBusy(false) }
  }
  return <><form className="gw-api-form" onSubmit={submit} aria-busy={busy}>
    <label className="gw-field"><span>{copy('Service category', 'سروس')} *</span><select name="service_category" required value={values.service_category} disabled={busy || categories.loading || !!categories.error} aria-invalid={!!error?.fields?.service_category} onChange={(event) => change('service_category', event.target.value)}><option value="">{copy('Choose a service', 'سروس منتخب کریں')}</option>{(categories.data || []).map((category) => <option key={category.id} value={category.id}>{category.service_name}</option>)}</select></label>
    <ErrorNotice error={categories.error} onRetry={categories.retry} />
    <Field name="title" label={copy('Job title', 'کام کا عنوان')} required maxLength={150} value={values.title} disabled={busy} error={error?.fields?.title} placeholder={copy('e.g. Kitchen sink leaking', 'مثلاً کچن کا سنک لیک ہو رہا ہے')} onChange={(event) => change('title', event.target.value)} />
    <Field name="description" label={copy('Describe the work', 'کام کی تفصیل')} multiline rows={4} value={values.description} disabled={busy} onChange={(event) => change('description', event.target.value)} />
    <Field name="budget" label={copy('Expected budget (PKR, optional)', 'متوقع بجٹ (روپے، اختیاری)')} inputMode="decimal" value={values.budget} disabled={busy} error={error?.fields?.budget} onChange={(event) => change('budget', event.target.value)} />
    <LocationField value={values} required onChange={(location) => { setValues((current) => ({ ...current, ...location })); setError(null) }} disabled={busy} errors={error?.fields || {}} />
    <ErrorNotice error={error} />
    <div className="gw-api-actions"><PendingButton type="submit" className="gw-button gw-primary" busy={busy} disabled={categories.loading || !!categories.error || !categories.data?.length}>{job ? copy('Save changes', 'تبدیلیاں محفوظ کریں') : copy('Post job', 'کام درج کریں')}</PendingButton><button type="button" className="gw-button gw-secondary" disabled={busy} onClick={() => guard.navigate(onCancel)}>{copy('Cancel', 'منسوخ کریں')}</button></div>
  </form>{guard.dialog}</>
}
