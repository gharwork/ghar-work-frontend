export const locationKeys = ['formatted_address', 'latitude', 'longitude', 'place_id']
export const locationValues = (profile) => ({
  formatted_address: profile?.formatted_address ?? '', latitude: profile?.latitude ?? null,
  longitude: profile?.longitude ?? null, place_id: profile?.place_id ?? '',
})
export function hasLocationPoint({ latitude, longitude }) {
  return latitude != null && latitude !== '' && Number.isFinite(Number(latitude)) && Math.abs(Number(latitude)) <= 90 &&
    longitude != null && longitude !== '' && Number.isFinite(Number(longitude)) && Math.abs(Number(longitude)) <= 180
}

export function locationErrors(values, required = false) {
  const errors = {}
  if (required && !values.formatted_address?.trim() && !hasLocationPoint(values)) errors.formatted_address = 'Enter the job address or choose a map location.'
  if ((values.formatted_address || '').length > 500) errors.formatted_address = 'Use 500 characters or fewer.'
  const lat = values.latitude, lng = values.longitude
  if ((lat == null) !== (lng == null)) errors.latitude = 'Provide both latitude and longitude, or clear both.'
  if (lat != null && (!Number.isFinite(Number(lat)) || Math.abs(Number(lat)) > 90)) errors.latitude = 'Latitude must be between -90 and 90.'
  if (lng != null && (!Number.isFinite(Number(lng)) || Math.abs(Number(lng)) > 180)) errors.longitude = 'Longitude must be between -180 and 180.'
  return errors
}

export function profileAddressValues(profile) {
  return { address_line: profile?.address_line ?? '', city: profile?.city ?? '', ...locationValues(profile) }
}

export function profileAddressErrors(values) {
  const errors = locationErrors(values)
  for (const [field, limit] of [['address_line', 255], ['city', 100]]) {
    const text = String(values[field] ?? '').trim()
    if (!text && !hasLocationPoint(values)) errors[field] = 'Enter this field or choose a map location.'
    else if (text.length > limit) errors[field] = `Use ${limit} characters or fewer.`
  }
  return errors
}

export async function locateDevice({ signal, maximumAge = 30000 } = {}) {
  if (!navigator.geolocation) throw new Error('Location is unavailable on this device.')
  const locate = options => new Promise((resolve, reject) => {
    signal?.throwIfAborted()
    navigator.geolocation.getCurrentPosition(resolve, reject, options)
  })
  try {
    return await locate({ timeout: 5500, maximumAge })
  } catch (error) {
    if (error.code === 1 || signal?.aborted) throw error
    return locate({ timeout: 8500, maximumAge: 0, enableHighAccuracy: true })
  }
}
