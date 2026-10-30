import { useEffect, useRef, useState } from 'react'
import { isMissingProfile, listCategories, saveProfile } from './api.js'
import { ErrorNotice, Field, PendingButton, useRemote } from './ApiUi.jsx'
import { Modal, useCopy } from './Ui.jsx'
import Icon from './Icons.jsx'
import LocationField from './LocationField.jsx'
import { requestNavigation } from './navigation.js'
import {
  formatCnic,
  validateWorker,
  workerFields,
  workerPayload,
  workerSections,
  workerValues,
} from './workerProfile.js'

export default function WorkerProfileForm({
  user,
  profile,
  onSaved,
  onCancel,
  onMissing,
  cancelLabel,
  mode = 'profile',
  leaving = false,
}) {
  const copy = useCopy()
  const categories = useRemote(listCategories)
  const [initial] = useState(() => workerValues(user, profile))
  const [values, setValues] = useState(initial)
  const [step, setStep] = useState(
    mode === 'services' ? 'services' : 'identity'
  )
  const [visited, setVisited] = useState(0)
  const [query, setQuery] = useState('')
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState(null)
  const [saving, setBusy] = useState(false)
  const busy = saving || leaving
  const [leave, setLeave] = useState(null)
  const form = useRef(null)
  const heading = useRef(null)
  const pending = useRef(false)
  const saved = useRef(false)
  const dirty = JSON.stringify(values) !== JSON.stringify(initial)
  const sections = mode === 'services' ? ['services'] : workerSections
  const index = sections.indexOf(step)
  const labels = {
    identity: copy('Your details', 'آپ کی تفصیلات'),
    services: copy('Services & pricing', 'سروسز اور قیمت'),
    location: copy('Your location', 'آپ کا مقام'),
    review: copy('Review & save', 'جائزہ اور محفوظ کریں'),
  }
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    heading.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [step])
  useEffect(() => {
    const beforeUnload = (event) => {
      if (!saved.current && (dirty || busy)) {
        event.preventDefault()
        event.returnValue = ''
      }
    }
    const beforeNavigate = (event) => {
      if (saved.current || (!dirty && !busy)) return
      event.preventDefault()
      if (!busy) setLeave(() => event.detail.proceed)
    }
    window.addEventListener('beforeunload', beforeUnload)
    window.addEventListener('gw:before-navigate', beforeNavigate)
    return () => {
      window.removeEventListener('beforeunload', beforeUnload)
      window.removeEventListener('gw:before-navigate', beforeNavigate)
    }
  }, [dirty, busy])
  const change = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setFailure(null)
  }
  const input = (field, label, options = {}) => (
    <Field
      key={field}
      name={field}
      label={label}
      value={values[field]}
      disabled={busy}
      error={errors[field]}
      onChange={(event) => change(field, event.target.value)}
      {...options}
    />
  )
  const showErrors = (nextErrors) => {
    setErrors(nextErrors)
    const first = Object.keys(nextErrors).find((field) =>
      Object.values(workerFields).flat().includes(field)
    )
    const target = workerSections.find((section) =>
      workerFields[section]?.includes(first)
    )
    if (target && mode !== 'services') setStep(target)
    requestAnimationFrame(() => {
      const control = form.current?.elements.namedItem(first)
      if (control?.focus) control.focus()
      else heading.current?.focus()
    })
  }
  const submit = async (event) => {
    event.preventDefault()
    if (pending.current || leaving) return
    const nextErrors = validateWorker(values, step, copy)
    if (
      ['services', 'review'].includes(step) &&
      categories.data &&
      values.category_ids.some(
        (id) => !categories.data.some((category) => category.id === id)
      )
    ) {
      nextErrors.category_ids = copy(
        'Remove services that are no longer available before saving.',
        'محفوظ کرنے سے پہلے وہ سروسز ہٹا دیں جو اب دستیاب نہیں۔'
      )
    }
    if (Object.keys(nextErrors).length) {
      showErrors(nextErrors)
      return
    }
    if (
      ['services', 'review'].includes(step) &&
      (categories.loading || categories.error || !categories.data?.length)
    ) {
      setStep('services')
      return
    }
    if (index < sections.length - 1) {
      setVisited(Math.max(visited, index + 1))
      setStep(sections[index + 1])
      return
    }
    const payload = workerPayload(values, initial, profile, mode)
    pending.current = true
    setBusy(true)
    setFailure(null)
    try {
      const result = Object.keys(payload).length
        ? await saveProfile('WORKER', payload, profile?.id)
        : profile
      saved.current = true
      onSaved(result)
    } catch (error) {
      setFailure(error)
      if (error.fields && typeof error.fields === 'object') {
        const fields = { ...error.fields }
        if (fields.categories) {
          fields.category_ids = fields.categories
          delete fields.categories
        }
        showErrors(fields)
      }
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  const cancel = () => {
    if (dirty) setLeave(() => onCancel)
    else onCancel?.()
  }
  const known = new Map(
    [...(profile?.categories || []), ...(categories.data || [])].map(
      (category) => [category.id, category]
    )
  )
  const selectedNames = values.category_ids
    .map((id) => known.get(id)?.service_name || `#${id}`)
    .join(', ')
  const filtered =
    categories.data?.filter((category) =>
      `${category.service_name} ${category.service_key}`
        .toLowerCase()
        .includes(query.toLowerCase().trim())
    ) || []
  const unavailable = categories.data
    ? values.category_ids.filter(
        (id) => !categories.data.some((category) => category.id === id)
      )
    : []
  return (
    <>
      {mode !== 'services' && (
        <nav
          className="gw-worker-steps"
          aria-label={copy('Worker profile steps', 'ورکر پروفائل کے مراحل')}
        >
          {sections.map((section, position) => (
            <button
              key={section}
              type="button"
              disabled={busy || position > visited}
              aria-current={step === section ? 'step' : undefined}
              onClick={() => {
                setStep(section)
                setFailure(null)
              }}
            >
              <span>
                {position < index ? (
                  <Icon name="check" size={15} />
                ) : (
                  position + 1
                )}
              </span>
              <strong>{labels[section]}</strong>
            </button>
          ))}
        </nav>
      )}
      <form
        ref={form}
        className="gw-api-form gw-worker-form"
        onSubmit={submit}
        noValidate
        aria-busy={busy}
      >
        <div className="gw-worker-step-heading" ref={heading} tabIndex={-1}>
          <span className="gw-eyebrow">
            {mode === 'services'
              ? copy('YOUR PROFESSIONAL OFFERING', 'آپ کی پیشہ ورانہ سروسز')
              : copy(`STEP ${index + 1} OF 4`, `مرحلہ ${index + 1} از 4`)}
          </span>
          <h2>{labels[step]}</h2>
          <p>
            {copy(
              'Changes are saved only when you confirm. Required fields are marked *.',
              'تبدیلیاں صرف تصدیق کے بعد محفوظ ہوتی ہیں۔ ضروری خانوں پر * ہے۔'
            )}
          </p>
        </div>
        {step === 'identity' && (
          <>
            <div className="gw-form-grid">
              {input('first_name', copy('First name', 'پہلا نام'), {
                required: true,
                maxLength: 150,
                autoComplete: 'given-name',
              })}
              {input('last_name', copy('Last name', 'آخری نام'), {
                required: true,
                maxLength: 150,
                autoComplete: 'family-name',
              })}
            </div>
            {input('cnic_number', copy('CNIC number', 'شناختی کارڈ نمبر'), {
              required: true,
              maxLength: 15,
              inputMode: 'numeric',
              autoComplete: 'off',
              placeholder: '35202-1234567-2',
              onBlur: () => {
                const formatted = formatCnic(values.cnic_number)
                if (formatted !== values.cnic_number)
                  change('cnic_number', formatted)
              },
            })}
            <p className="gw-worker-note">
              <Icon name="shield" size={17} />
              {copy(
                'Your CNIC is not shown on the public profile screen. Never put it in your bio.',
                'شناختی کارڈ عوامی پروفائل پر نہیں دکھایا جاتا۔ اسے تعارف میں نہ لکھیں۔'
              )}
            </p>
          </>
        )}
        {step === 'services' && (
          <>
            <fieldset className="gw-category-choices" disabled={busy}>
              <legend>
                {copy('Choose your services', 'اپنی سروسز منتخب کریں')} *
              </legend>
              {categories.loading && (
                <p role="status">
                  <span className="gw-spinner" />{' '}
                  {copy('Loading categories...', 'سروسز لوڈ ہو رہی ہیں...')}
                </p>
              )}
              <ErrorNotice
                error={categories.error}
                onRetry={categories.retry}
              />
              {!categories.loading && !categories.error && (
                <>
                  <Field
                    label={copy('Search services', 'سروس تلاش کریں')}
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                  <div className="gw-worker-category-grid">
                    {filtered.map((category) => (
                      <label
                        key={category.id}
                        className={
                          values.category_ids.includes(category.id)
                            ? 'selected'
                            : ''
                        }
                      >
                        <input
                          type="checkbox"
                          name="category_ids"
                          value={category.id}
                          checked={values.category_ids.includes(category.id)}
                          onChange={(event) =>
                            change(
                              'category_ids',
                              event.target.checked
                                ? [...values.category_ids, category.id]
                                : values.category_ids.filter(
                                    (id) => id !== category.id
                                  )
                            )
                          }
                        />
                        <span>{category.service_name}</span>
                      </label>
                    ))}
                  </div>
                  {!filtered.length && (
                    <p>
                      {copy(
                        query
                          ? 'No matching services. Try another search.'
                          : 'No services are available yet. Try again later.',
                        query
                          ? 'کوئی سروس نہیں ملی۔ دوسری تلاش کریں۔'
                          : 'ابھی سروسز دستیاب نہیں۔ بعد میں کوشش کریں۔'
                      )}
                    </p>
                  )}
                  {!categories.data?.length && (
                    <button
                      type="button"
                      className="gw-button gw-secondary"
                      onClick={categories.retry}
                    >
                      {copy('Refresh services', 'سروسز تازہ کریں')}
                    </button>
                  )}
                  {unavailable.map((id) => (
                    <div className="gw-worker-note" key={id}>
                      <span>
                        {known.get(id)?.service_name || `#${id}`} -{' '}
                        {copy('No longer listed', 'اب دستیاب نہیں')}
                      </span>
                      <button
                        type="button"
                        className="gw-button gw-secondary"
                        onClick={() =>
                          change(
                            'category_ids',
                            values.category_ids.filter(
                              (selected) => selected !== id
                            )
                          )
                        }
                      >
                        {copy('Remove', 'ہٹائیں')}
                      </button>
                    </div>
                  ))}
                  <p className="gw-api-muted">
                    {copy(
                      `${values.category_ids.length} selected`,
                      `${values.category_ids.length} منتخب`
                    )}
                    {selectedNames ? `: ${selectedNames}` : ''}
                  </p>
                </>
              )}
              {errors.category_ids && (
                <p className="gw-form-error" role="alert">
                  {Array.isArray(errors.category_ids)
                    ? errors.category_ids.join(' ')
                    : errors.category_ids}
                </p>
              )}
            </fieldset>
            {input('bio', copy('About your work', 'اپنے کام کے بارے میں'), {
              multiline: true,
              maxLength: 5000,
              placeholder: copy(
                'Tell customers about the work you do well.',
                'کسٹمرز کو اپنی مہارت اور کام کے بارے میں بتائیں۔'
              ),
            })}
            <div className="gw-form-grid">
              {input(
                'years_experience',
                copy('Years of experience', 'تجربہ (سال)'),
                { required: true, type: 'number', min: 0, max: 32767, step: 1 }
              )}
              {input(
                'starting_price',
                copy('Starting price (PKR)', 'ابتدائی قیمت (روپے)'),
                {
                  inputMode: 'decimal',
                  placeholder: copy('Optional', 'اختیاری'),
                }
              )}
            </div>
            <p className="gw-api-muted">
              {copy(
                'One starting price applies to your profile. Category-specific pricing is not supported yet.',
                'ایک ابتدائی قیمت پورے پروفائل کے لیے ہے۔ ہر سروس کی الگ قیمت ابھی دستیاب نہیں۔'
              )}
            </p>
          </>
        )}
        {step === 'location' && (
          <>
            <LocationField profileAddress value={values} onChange={(location) => { setValues((current) => ({ ...current, ...location })); setErrors({}); setFailure(null) }} disabled={busy} errors={errors} />
            <div className="gw-form-grid">
              {input('address_line', copy('Area / street address', 'علاقہ / گلی کا پتہ'), { required: true, maxLength: 255, autoComplete: 'address-line1', onChange: (event) => { setValues((current) => ({ ...current, address_line: event.target.value, ...{ formatted_address: '', latitude: null, longitude: null, place_id: '' } })); setErrors({}); setFailure(null) } })}
              {input('city', copy('City', 'شہر'), { required: true, maxLength: 100, autoComplete: 'address-level2', onChange: (event) => { setValues((current) => ({ ...current, city: event.target.value, formatted_address: '', latitude: null, longitude: null, place_id: '' })); setErrors({}); setFailure(null) } })}
            </div>
            <div className="gw-worker-note">
              <Icon name="pin" size={18} />
              <p>
                {copy(
                  'Add your working location to find nearby jobs. Search for an address or use your current location.',
                  'قریبی کام تلاش کرنے کے لیے اپنے کام کا مقام درج کریں۔'
                )}
              </p>
            </div>
          </>
        )}
        {step === 'review' && (
          <>
            <div className="gw-worker-review">
              <div className="gw-worker-review-avatar">
                {values.first_name.trim().slice(0, 1).toUpperCase() || 'W'}
              </div>
              <div>
                <h3>
                  {values.first_name} {values.last_name}
                </h3>
                <p>{values.formatted_address || [values.address_line, values.city].filter(Boolean).join(', ')}</p>
              </div>
            </div>
            <dl className="gw-profile-details">
              <div>
                <dt>{copy('CNIC', 'شناختی کارڈ')}</dt>
                <dd>
                  {copy('Provided', 'درج ہے')} · •••••-•••••••-
                  {formatCnic(values.cnic_number).slice(-1)}
                </dd>
              </div>
              <div>
                <dt>{copy('Services', 'سروسز')}</dt>
                <dd>{selectedNames}</dd>
              </div>
              <div>
                <dt>{copy('Experience', 'تجربہ')}</dt>
                <dd>
                  {values.years_experience} {copy('years', 'سال')}
                </dd>
              </div>
              <div>
                <dt>{copy('Starting price', 'ابتدائی قیمت')}</dt>
                <dd>
                  {values.starting_price === ''
                    ? copy('Not provided', 'درج نہیں')
                    : `PKR ${values.starting_price}`}
                </dd>
              </div>
              <div>
                <dt>{copy('Address', 'پتہ')}</dt>
                <dd>
                  {values.formatted_address || copy('Not provided', 'درج نہیں')}
                </dd>
              </div>
              <div>
                <dt>{copy('Verification', 'تصدیق')}</dt>
                <dd>
                  {profile?.is_verified_worker
                    ? copy('Verified worker', 'تصدیق شدہ ورکر')
                    : copy('Not yet verified', 'ابھی تصدیق نہیں ہوئی')}
                </dd>
              </div>
            </dl>
            {values.bio && <p className="gw-profile-bio">{values.bio}</p>}
            <p className="gw-worker-note">
              <Icon name="info" size={17} />
              {copy(
                'Saving does not verify you or create a booking. Only an administrator can change worker verification.',
                'محفوظ کرنے سے تصدیق یا بکنگ نہیں ہوتی۔ ورکر کی تصدیق صرف منتظم کر سکتا ہے۔'
              )}
            </p>
          </>
        )}
        <ErrorNotice error={failure} />
        {isMissingProfile(failure) && onMissing && (
          <button
            type="button"
            className="gw-button gw-secondary"
            onClick={() => requestNavigation(onMissing)}
          >
            {copy('Set up profile again', 'پروفائل دوبارہ بنائیں')}
          </button>
        )}
        <div className="gw-worker-form-actions">
          <div>
            {index > 0 && (
              <button
                type="button"
                className="gw-button gw-secondary"
                disabled={busy}
                onClick={() => setStep(sections[index - 1])}
              >
                {copy('Back', 'واپس')}
              </button>
            )}
            {onCancel && (
              <button
                type="button"
                className="gw-button gw-secondary"
                disabled={busy}
                onClick={cancel}
              >
                {cancelLabel || copy('Cancel', 'منسوخ کریں')}
              </button>
            )}
          </div>
          <PendingButton
            type="submit"
            className="gw-button gw-primary"
            busy={busy}
            disabled={
              step === 'services' &&
              (categories.loading ||
                !!categories.error ||
                !categories.data?.length)
            }
          >
            {index < sections.length - 1
              ? copy('Continue', 'آگے بڑھیں')
              : copy(
                  profile ? 'Save changes' : 'Save worker profile',
                  profile ? 'تبدیلیاں محفوظ کریں' : 'ورکر پروفائل محفوظ کریں'
                )}
            <Icon name="arrow" size={17} />
          </PendingButton>
        </div>
      </form>
      {leave && (
        <Modal
          title={copy(
            'Discard unsaved changes?',
            'غیر محفوظ تبدیلیاں ختم کریں؟'
          )}
          onClose={() => setLeave(null)}
        >
          <div className="gw-padded-panel gw-api-stack">
            <p>
              {copy(
                'Your saved profile stays unchanged. Information entered in this form will be lost.',
                'محفوظ پروفائل تبدیل نہیں ہوگا۔ اس فارم میں درج معلومات ختم ہو جائیں گی۔'
              )}
            </p>
            <div className="gw-api-actions">
              <button
                className="gw-button gw-secondary"
                onClick={() => setLeave(null)}
              >
                {copy('Keep editing', 'ترمیم جاری رکھیں')}
              </button>
              <button
                className="gw-button gw-danger"
                onClick={() => {
                  saved.current = true
                  const proceed = leave
                  setLeave(null)
                  proceed()
                }}
              >
                {copy('Discard changes', 'تبدیلیاں ختم کریں')}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
