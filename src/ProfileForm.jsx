import { useRef, useState } from 'react'
import { listCategories, saveProfile } from './api.js'
import { ErrorNotice, Field, PendingButton, useRemote } from './ApiUi.jsx'
import { useCopy } from './Ui.jsx'

function valuesFor(user, profile) {
  return {
    first_name: profile?.first_name ?? user?.first_name ?? '',
    last_name: profile?.last_name ?? user?.last_name ?? '',
    address_line: profile?.address_line ?? '',
    city: profile?.city ?? '',
    cnic_number: profile?.cnic_number ?? '',
    bio: profile?.bio ?? '',
    years_experience: profile?.years_experience ?? 0,
    starting_price: profile?.starting_price ?? '',
    category_ids: profile?.categories?.map((category) => category.id) ?? [],
  }
}

export default function ProfileForm({ user, profile, onSaved, onCancel }) {
  const copy = useCopy()
  const worker = user.role_key === 'WORKER'
  const categories = useRemote(
    (signal) => (worker ? listCategories(signal) : Promise.resolve([])),
    [worker]
  )
  const [initial] = useState(() => valuesFor(user, profile))
  const [values, setValues] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const pending = useRef(false)
  const change = (field, value) =>
    setValues((current) => ({ ...current, [field]: value }))
  const input = (field, label, options = {}) => (
    <Field
      key={field}
      name={field}
      label={label}
      value={values[field]}
      onChange={(event) => change(field, event.target.value)}
      error={error?.fields?.[field]}
      disabled={busy}
      {...options}
    />
  )
  const submit = async (event) => {
    event.preventDefault()
    if (pending.current) return
    if (worker && !values.category_ids.length) {
      setError(
        new Error(
          copy(
            'Choose at least one service category.',
            'کم از کم ایک سروس منتخب کریں۔'
          )
        )
      )
      return
    }
    pending.current = true
    setBusy(true)
    setError(null)
    const fields = [
      'first_name',
      'last_name',
      'address_line',
      'city',
      ...(worker
        ? [
            'cnic_number',
            'bio',
            'years_experience',
            'starting_price',
            'category_ids',
          ]
        : []),
    ]
    const payload = {}
    for (const field of fields) {
      let value = values[field]
      if (typeof value === 'string') value = value.trim()
      if (profile && JSON.stringify(value) === JSON.stringify(initial[field]))
        continue
      if (field === 'years_experience') value = Number(value)
      if (field === 'starting_price')
        value = value === '' ? null : Number(value).toFixed(2)
      payload[field] = value
    }
    if (profile && ('city' in payload || 'address_line' in payload)) {
      Object.assign(payload, {
        formatted_address: null,
        latitude: null,
        longitude: null,
        place_id: null,
      })
    }
    try {
      const saved = Object.keys(payload).length
        ? await saveProfile(user.role_key, payload, profile?.id)
        : profile
      onSaved(saved)
    } catch (failure) {
      setError(failure)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  return (
    <form className="gw-api-form" onSubmit={submit} aria-busy={busy}>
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
      {input(
        'address_line',
        copy('Street / area address', 'گلی / علاقے کا پتہ'),
        { required: true, maxLength: 255, autoComplete: 'street-address' }
      )}
      {input('city', copy('City', 'شہر'), {
        required: true,
        maxLength: 100,
        autoComplete: 'address-level2',
      })}
      {worker && (
        <>
          {input('cnic_number', copy('CNIC number', 'شناختی کارڈ نمبر'), {
            required: true,
            maxLength: 15,
            pattern: '[0-9]{5}-[0-9]{7}-[0-9]',
            placeholder: '35202-1234567-2',
            autoComplete: 'off',
          })}
          {input('bio', copy('About your work', 'اپنے کام کے بارے میں'), {
            multiline: true,
            maxLength: 5000,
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
              { type: 'number', min: 0, max: 99999999.99, step: '0.01' }
            )}
          </div>
          <fieldset className="gw-category-choices" disabled={busy}>
            <legend>{copy('Your service categories', 'آپ کی سروسز')} *</legend>
            {categories.loading && (
              <p role="status">
                {copy('Loading categories...', 'سروسز لوڈ ہو رہی ہیں...')}
              </p>
            )}
            <ErrorNotice error={categories.error} onRetry={categories.retry} />
            {!categories.loading &&
              !categories.error &&
              !categories.data?.length && (
                <p>
                  {copy(
                    'No categories are available. Please try again later.',
                    'ابھی کوئی سروس دستیاب نہیں۔ بعد میں کوشش کریں۔'
                  )}
                </p>
              )}
            <div className="gw-category-options">
              {categories.data?.map((category) => (
                <label key={category.id}>
                  <input
                    type="checkbox"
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
                  {category.service_name}
                </label>
              ))}
            </div>
          </fieldset>
          <p className="gw-api-muted">
            {copy(
              'Worker verification is reviewed by an administrator. It cannot be changed here.',
              'ورکر کی تصدیق منتظم کرتا ہے۔ اسے یہاں تبدیل نہیں کیا جا سکتا۔'
            )}
          </p>
        </>
      )}
      <ErrorNotice error={error} />
      <div className="gw-api-actions">
        <PendingButton
          className="gw-button gw-primary"
          type="submit"
          busy={busy}
          disabled={
            worker &&
            (categories.loading ||
              !!categories.error ||
              !categories.data?.length)
          }
        >
          {copy(
            profile ? 'Save changes' : 'Save profile',
            profile ? 'تبدیلیاں محفوظ کریں' : 'پروفائل محفوظ کریں'
          )}
        </PendingButton>
        {onCancel && (
          <button
            type="button"
            className="gw-button gw-secondary"
            disabled={busy}
            onClick={onCancel}
          >
            {copy('Cancel', 'منسوخ کریں')}
          </button>
        )}
      </div>
    </form>
  )
}
