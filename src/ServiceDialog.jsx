import { useState } from 'react'
import { useLang } from './i18n.jsx'
import { localDate, money, serviceName } from './catalogue.js'
import { Modal, Photo, useCopy, useUi } from './Ui.jsx'
import { useWorkspace } from './workspace.jsx'
import Icon from './Icons.jsx'

const slots = [
  '09:00 - 11:00',
  '11:00 - 13:00',
  '14:00 - 16:00',
  '16:00 - 18:00',
]

export default function ServiceDialog({ service, draft, onClose, onSaved }) {
  const copy = useCopy()
  const { lang } = useLang()
  const { city, data, update } = useWorkspace()
  const { notify } = useUi()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    date: draft?.date || '',
    time: draft?.time || slots[0],
    area: draft?.area || city?.name || '',
    notes: draft?.notes || '',
  })
  const [error, setError] = useState('')
  const setField = (field, value) =>
    setForm((previous) => ({ ...previous, [field]: value }))
  const valid = () => {
    if (!form.date || form.date < localDate()) {
      setError(
        copy(
          'Please choose today or a future date.',
          'آج یا آنے والی تاریخ منتخب کریں۔'
        )
      )
      return false
    }
    if (form.area.trim().length < 3) {
      setError(
        copy(
          'Enter a city or area with at least 3 characters.',
          'شہر یا علاقے کا نام کم از کم ۳ حروف میں لکھیں۔'
        )
      )
      return false
    }
    setError('')
    return true
  }
  const save = () => {
    if (!valid()) {
      setStep(0)
      return
    }
    if (!draft && data.drafts.length >= 100) {
      setError(
        copy(
          'Your device has 100 drafts. Remove an older draft first.',
          'پہلے کوئی پرانا ڈرافٹ حذف کریں۔'
        )
      )
      return
    }
    const next = {
      ...form,
      area: form.area.trim(),
      notes: form.notes.trim(),
      id: draft?.id || crypto.randomUUID(),
      serviceId: service.id,
      createdAt: draft?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    update((previous) => ({
      drafts: draft
        ? previous.drafts.map((item) => (item.id === draft.id ? next : item))
        : [next, ...previous.drafts],
    }))
    notify(
      copy(
        'Booking draft saved on this device. Nothing has been submitted.',
        'بکنگ ڈرافٹ اس ڈیوائس پر محفوظ ہے۔ درخواست ارسال نہیں ہوئی۔'
      )
    )
    onSaved()
  }
  return (
    <Modal
      title={
        step === 0
          ? serviceName(service, lang)
          : copy('Review your plan', 'اپنے منصوبے کا جائزہ لیں')
      }
      onClose={onClose}
      wide
    >
      <div className="gw-service-dialog">
        <div
          className="gw-stepper"
          aria-label={copy('Booking progress', 'بکنگ کے مراحل')}
        >
          <span className={step === 0 ? 'active' : 'complete'}>
            <b>{step > 0 ? <Icon name="check" size={13} /> : '1'}</b>
            {copy('Service details', 'سروس کی تفصیل')}
          </span>
          <i />
          <span className={step === 1 ? 'active' : ''}>
            <b>2</b>
            {copy('Review & save', 'جائزہ اور محفوظ کریں')}
          </span>
        </div>
        {step === 0 ? (
          <form
            className="gw-booking-form"
            onSubmit={(event) => {
              event.preventDefault()
              if (valid()) setStep(1)
            }}
          >
            <div className="gw-service-intro">
              <Photo src={service.image} />
              <div>
                <span className={`gw-tag tone-${service.tone}`}>
                  <Icon name={service.icon} size={14} />
                  {copy('Service planning', 'سروس کی منصوبہ بندی')}
                </span>
                <h3>{serviceName(service, lang)}</h3>
                <p>
                  {lang === 'ur' ? service.descriptionUr : service.description}
                </p>
                <span className="gw-service-estimate">
                  {money(service.price)}{' '}
                  <small>
                    {copy('indicative starting estimate', 'ابتدائی تخمینہ')}
                  </small>
                </span>
              </div>
            </div>
            <div className="gw-form-grid">
              <label className="gw-field">
                {copy('Preferred date', 'پسندیدہ تاریخ')}
                <input
                  required
                  type="date"
                  min={localDate()}
                  value={form.date}
                  onChange={(event) => setField('date', event.target.value)}
                />
              </label>
              <label className="gw-field">
                {copy('City or area', 'شہر یا علاقہ')}
                <input
                  required
                  minLength={3}
                  maxLength={100}
                  autoComplete="address-level2"
                  placeholder={copy(
                    'e.g. Gulberg, Lahore',
                    'مثلاً گلبرگ، لاہور'
                  )}
                  value={form.area}
                  onChange={(event) => setField('area', event.target.value)}
                />
              </label>
            </div>
            <fieldset className="gw-time-field">
              <legend>{copy('Preferred time', 'پسندیدہ وقت')}</legend>
              <div className="gw-time-slots">
                {slots.map((slot) => (
                  <label
                    key={slot}
                    className={form.time === slot ? 'selected' : ''}
                  >
                    <input
                      type="radio"
                      name="time"
                      value={slot}
                      checked={form.time === slot}
                      onChange={() => setField('time', slot)}
                    />
                    <Icon name="clock" size={15} />
                    {slot}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="gw-field">
              {copy('What needs attention?', 'کیا کام کروانا ہے؟')}{' '}
              <small>{copy('Optional', 'اختیاری')}</small>
              <textarea
                rows={3}
                maxLength={1000}
                value={form.notes}
                placeholder={copy(
                  'Share a few details about the job. Avoid private or sensitive information.',
                  'کام کی مختصر تفصیل لکھیں۔ حساس معلومات شامل نہ کریں۔'
                )}
                onChange={(event) => setField('notes', event.target.value)}
              />
              <span className="gw-character-count">
                {form.notes.length}/1000
              </span>
            </label>
            <p className="gw-inline-note">
              <Icon name="info" size={17} />
              {copy(
                'Plan now, book later. Availability and final pricing are not connected yet.',
                'ابھی منصوبہ بنائیں، بکنگ بعد میں۔ دستیابی اور حتمی قیمت ابھی منسلک نہیں۔'
              )}
            </p>
            {error && (
              <p role="alert" className="gw-form-error">
                {error}
              </p>
            )}
            <footer className="gw-modal-actions">
              <button
                type="button"
                className="gw-button gw-secondary"
                onClick={onClose}
              >
                {copy('Not now', 'ابھی نہیں')}
              </button>
              <button className="gw-button gw-primary" type="submit">
                {copy('Review details', 'تفصیلات دیکھیں')}
                <Icon name="arrow" size={17} />
              </button>
            </footer>
          </form>
        ) : (
          <div className="gw-review">
            <span className={`gw-category-icon tone-${service.tone}`}>
              <Icon name={service.icon} size={30} />
            </span>
            <h3>{serviceName(service, lang)}</h3>
            <dl>
              <div>
                <dt>{copy('Preferred date', 'پسندیدہ تاریخ')}</dt>
                <dd>
                  {new Date(`${form.date}T12:00:00`).toLocaleDateString(
                    lang === 'ur' ? 'ur-PK' : 'en-PK',
                    { day: 'numeric', month: 'long', year: 'numeric' }
                  )}
                </dd>
              </div>
              <div>
                <dt>{copy('Time', 'وقت')}</dt>
                <dd>{form.time}</dd>
              </div>
              <div>
                <dt>{copy('Area', 'علاقہ')}</dt>
                <dd>{form.area}</dd>
              </div>
              <div>
                <dt>{copy('Starting estimate', 'ابتدائی تخمینہ')}</dt>
                <dd>{money(service.price)}</dd>
              </div>
              {form.notes && (
                <div>
                  <dt>{copy('Job details', 'کام کی تفصیل')}</dt>
                  <dd>{form.notes}</dd>
                </div>
              )}
            </dl>
            <div className="gw-notice">
              <Icon name="bookmark" />
              <p>
                <strong>
                  {copy(
                    'A draft, not a confirmed booking',
                    'یہ ڈرافٹ ہے، تصدیق شدہ بکنگ نہیں'
                  )}
                </strong>
                {copy(
                  'Saved in this browser only. No professional is contacted, no time slot is reserved, and no payment is taken. Final prices may include materials and additional work.',
                  'صرف اس براؤزر میں محفوظ ہوگا۔ کسی کاریگر سے رابطہ، وقت کی ریزرویشن یا ادائیگی نہیں ہوگی۔'
                )}
              </p>
            </div>
            {error && (
              <p role="alert" className="gw-form-error">
                {error}
              </p>
            )}
            <footer className="gw-modal-actions">
              <button
                className="gw-button gw-secondary"
                onClick={() => setStep(0)}
              >
                {copy('Edit details', 'تفصیلات تبدیل کریں')}
              </button>
              <button className="gw-button gw-primary" onClick={save}>
                <Icon name="bookmark" size={17} />
                {copy('Save booking draft', 'بکنگ ڈرافٹ محفوظ کریں')}
              </button>
            </footer>
          </div>
        )}
      </div>
    </Modal>
  )
}
