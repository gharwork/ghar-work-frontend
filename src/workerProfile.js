import { profileAddressValues, profileAddressErrors, locationKeys } from './location.js'
export const workerSections = ['identity', 'services', 'location', 'review']
export const workerFields = {
  identity: ['first_name', 'last_name', 'cnic_number'],
  services: ['bio', 'years_experience', 'starting_price', 'category_ids'],
  location: ['address_line', 'city', ...locationKeys],
}

export function formatCnic(value = '') {
  if (!/^[\d\s-]*$/.test(String(value))) return String(value).trim()
  const digits = String(value).replace(/\D/g, '')
  return digits.length === 13
    ? `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`
    : String(value).trim()
}

export function workerValues(user, profile) {
  return {
    first_name: profile?.first_name ?? user?.first_name ?? '',
    last_name: profile?.last_name ?? user?.last_name ?? '',
    cnic_number: formatCnic(profile?.cnic_number),
    bio: profile?.bio ?? '',
    years_experience: String(profile?.years_experience ?? 0),
    starting_price: profile?.starting_price ?? '',
    category_ids: profile?.categories?.map((category) => category.id) ?? [],
    ...profileAddressValues(profile),
  }
}

export function validateWorker(values, section, copy = (english) => english) {
  const fields =
    section === 'review'
      ? Object.values(workerFields).flat()
      : workerFields[section] || []
  const errors = {}
  const text = (field) => String(values[field] ?? '').trim()
  for (const field of ['first_name', 'last_name']) {
    if (fields.includes(field) && !text(field))
      errors[field] = copy('This field is required.', 'یہ خانہ ضروری ہے۔')
  }
  for (const [field, maximum] of Object.entries({
    first_name: 150,
    last_name: 150,
    bio: 5000,
  })) {
    if (fields.includes(field) && text(field).length > maximum)
      errors[field] = copy(
        `Use ${maximum} characters or fewer.`,
        `${maximum} یا اس سے کم حروف استعمال کریں۔`
      )
  }
  if (
    fields.includes('cnic_number') &&
    !/^\d{5}-\d{7}-\d$/.test(formatCnic(values.cnic_number))
  )
    errors.cnic_number = copy(
      'Enter a valid 13-digit CNIC.',
      'درست تیرہ ہندسوں کا شناختی کارڈ نمبر درج کریں۔'
    )
  if (fields.includes('category_ids') && !values.category_ids.length)
    errors.category_ids = copy(
      'Choose at least one service.',
      'کم از کم ایک سروس منتخب کریں۔'
    )
  if (
    fields.includes('years_experience') &&
    (!/^\d+$/.test(text('years_experience')) ||
      Number(values.years_experience) > 32767)
  )
    errors.years_experience = copy(
      'Enter a whole number from 0 to 32767.',
      'صفر سے 32767 تک مکمل عدد درج کریں۔'
    )
  if (
    fields.includes('starting_price') &&
    text('starting_price') &&
    (!/^\d+(\.\d{1,2})?$/.test(text('starting_price')) ||
      Number(values.starting_price) > 99999999.99)
  )
    errors.starting_price = copy(
      'Enter a non-negative amount with up to two decimal places.',
      'صفر یا اس سے زیادہ رقم دو اعشاری ہندسوں تک درج کریں۔'
    )
  if (section === 'location' || section === 'review') Object.assign(errors, profileAddressErrors(values))
  return errors
}

function normalized(field, value) {
  if (field === 'latitude' || field === 'longitude') return value == null || value === '' ? null : Number(value)
  if (field === 'category_ids')
    return [...new Set(value)].sort((first, second) => first - second)
  if (field === 'cnic_number') return formatCnic(value)
  if (field === 'years_experience') return Number(value)
  if (field === 'starting_price')
    return String(value ?? '').trim() === '' ? null : Number(value).toFixed(2)
  return String(value ?? '').trim()
}

export function workerPayload(values, initial, profile, section) {
  const fields =
    section === 'services'
      ? workerFields.services
      : Object.values(workerFields).flat()
  const payload = {}
  for (const field of fields) {
    const value = normalized(field, values[field])
    if (
      !profile ||
      JSON.stringify(value) !==
        JSON.stringify(normalized(field, initial[field]))
    )
      payload[field] = value
  }
  return payload
}

export function workerChecklist(user, profile) {
  return [
    {
      key: 'identity',
      done: !!(
        profile?.first_name &&
        profile?.last_name &&
        profile?.cnic_number
      ),
      destination: 'account',
    },
    {
      key: 'services',
      done: !!profile?.categories?.length,
      destination: 'services',
    },
    {
      key: 'location',
      done: !!(profile?.address_line && profile?.city),
      destination: 'account',
    },
    {
      key: 'bio',
      done: !!profile?.bio?.trim(),
      destination: 'services',
      optional: true,
    },
    {
      key: 'price',
      done: profile?.starting_price != null && profile.starting_price !== '',
      destination: 'services',
      optional: true,
    },
    {
      key: 'phone',
      done: !!user?.phone,
      destination: 'contact',
      optional: true,
    },
  ]
}

export function publicProfileUrl(id) {
  const url = new URL(window.location.href)
  url.search = ''
  url.hash = `worker/${id}`
  return url.href
}
