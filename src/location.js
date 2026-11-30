export const locationKeys = ['formatted_address', 'latitude', 'longitude', 'place_id']
export const locationValues = (profile) => ({
  formatted_address: profile?.formatted_address ?? '', latitude: profile?.latitude ?? null,
  longitude: profile?.longitude ?? null, place_id: profile?.place_id ?? '',
})
export function locationErrors(values, required = false) {
  const errors = {}
  if (required && !values.formatted_address?.trim()) errors.formatted_address = 'Enter the job address.'
  if ((values.formatted_address || '').length > 500) errors.formatted_address = 'Use 500 characters or fewer.'
  const lat = values.latitude, lng = values.longitude
  if (required && (lat == null || lng == null)) errors.latitude = 'Choose a map pin or use your current location.'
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
    if (!String(values[field] ?? '').trim()) errors[field] = 'This field is required.'
    else if (values[field].trim().length > limit) errors[field] = `Use ${limit} characters or fewer.`
  }
  return errors
}
