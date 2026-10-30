import { useEffect, useRef, useState } from 'react'
import { GOOGLE_MAPS_API_KEY } from './config.js'
import { ErrorNotice, Field, PendingButton } from './ApiUi.jsx'
import { useCopy } from './Ui.jsx'

let mapsFlight
export function loadMaps() {
  if (window.google?.maps?.importLibrary) return Promise.resolve(window.google.maps)
  if (!GOOGLE_MAPS_API_KEY) return Promise.reject(new Error('Location search is unavailable. Enter your address manually.'))
  if (mapsFlight) return mapsFlight
  mapsFlight = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const timer = setTimeout(() => fail(), 15000)
    const fail = () => {
      clearTimeout(timer)
      script.remove()
      delete window.gwMapsReady
      reject(new Error('Location search could not load. Enter your address manually or retry.'))
    }
    window.gwMapsReady = () => {
      clearTimeout(timer)
      delete window.gwMapsReady
      resolve(window.google.maps)
    }
    const query = new URLSearchParams({ key: GOOGLE_MAPS_API_KEY, v: 'weekly', loading: 'async', callback: 'gwMapsReady' })
    script.src = `https://maps.googleapis.com/maps/api/js?${query}`
    script.async = true
    script.onerror = fail
    document.head.appendChild(script)
  }).catch((error) => { mapsFlight = null; throw error })
  return mapsFlight
}
export const locationValues = (profile) => ({
  formatted_address: profile?.formatted_address ?? '',
  latitude: profile?.latitude ?? null,
  longitude: profile?.longitude ?? null,
  place_id: profile?.place_id ?? '',
})
export const locationKeys = ['formatted_address', 'latitude', 'longitude', 'place_id']
export function locationErrors(values, required = false) {
  const errors = {}
  if (required && !values.formatted_address?.trim()) errors.formatted_address = 'Enter the job address.'
  if ((values.formatted_address || '').length > 500) errors.formatted_address = 'Use 500 characters or fewer.'
  const lat = values.latitude, lng = values.longitude
  if ((lat == null) !== (lng == null)) errors.latitude = 'Provide both latitude and longitude, or clear both.'
  if (lat != null && (!Number.isFinite(Number(lat)) || Math.abs(Number(lat)) > 90)) errors.latitude = 'Latitude must be between -90 and 90.'
  if (lng != null && (!Number.isFinite(Number(lng)) || Math.abs(Number(lng)) > 180)) errors.longitude = 'Longitude must be between -180 and 180.'
  return errors
}

function addressParts(components = [], formatted = '') {
  const component = (type) => {
    const part = components.find((item) => item.types?.includes(type))
    return part?.longText || part?.long_name || ''
  }
  const city = component('locality') || component('postal_town')
  const address = [component('street_number'), component('route')].filter(Boolean).join(' ')
    || component('sublocality_level_1') || component('neighborhood') || formatted.split(',')[0]?.trim()
  return { ...(city ? { city } : {}), ...(address ? { address_line: address.slice(0, 255) } : {}) }
}

export default function LocationField({ value, onChange, disabled, errors = {}, required = false, profileAddress = false }) {
  const copy = useCopy()
  const [suggestions, setSuggestions] = useState([])
  const [search, setSearch] = useState('')
  const [revision, setRevision] = useState(0)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [coordinates, setCoordinates] = useState(false)
  const epoch = useRef(0)
  const token = useRef(null)
  const pending = useRef(false)
  useEffect(() => {
    const attempt = ++epoch.current
    if (!GOOGLE_MAPS_API_KEY || search.trim().length < 3) { setSuggestions([]); return }
    const timer = setTimeout(async () => {
      try {
        const maps = await loadMaps()
        const { AutocompleteSuggestion, AutocompleteSessionToken } = await maps.importLibrary('places')
        token.current ||= new AutocompleteSessionToken()
        const result = await AutocompleteSuggestion.fetchAutocompleteSuggestions({ input: search, sessionToken: token.current, includedRegionCodes: ['pk'] })
        if (attempt === epoch.current) { setSuggestions(result.suggestions); setError(null) }
      } catch (failure) { if (attempt === epoch.current) setError(failure) }
    }, 350)
    return () => { clearTimeout(timer); epoch.current++ }
  }, [search, revision])
  useEffect(() => () => { epoch.current++ }, [])
  const choose = async (prediction) => {
    if (pending.current || disabled) return
    pending.current = true
    const attempt = ++epoch.current
    setBusy(true)
    try {
      const place = prediction.toPlace()
      await place.fetchFields({ fields: ['id', 'formattedAddress', 'location', ...(profileAddress ? ['addressComponents'] : [])] })
      if (attempt !== epoch.current) return
      onChange({ formatted_address: place.formattedAddress || prediction.text.toString(), latitude: place.location?.lat() ?? null, longitude: place.location?.lng() ?? null, place_id: place.id || '', ...(profileAddress ? addressParts(place.addressComponents, place.formattedAddress) : {}) })
      setError(null)
      token.current = null
      setSearch('')
      setSuggestions([])
    } catch (failure) { if (attempt === epoch.current) setError(failure) }
    finally { pending.current = false; setBusy(false) }
  }
  const locate = () => {
    if (!navigator.geolocation || pending.current) { setError(new Error('Location is unavailable on this device.')); return }
    pending.current = true
    const attempt = ++epoch.current
    setBusy(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        let address = value.formatted_address, placeId = '', parts = {}
        if (GOOGLE_MAPS_API_KEY) {
          const maps = await loadMaps()
          const { Geocoder } = await maps.importLibrary('geocoding')
          const result = await new Geocoder().geocode({ location: { lat: coords.latitude, lng: coords.longitude } })
          address = result.results[0]?.formatted_address || address
          placeId = result.results[0]?.place_id || ''
          if (profileAddress) parts = addressParts(result.results[0]?.address_components, address)
        }
        if (attempt === epoch.current) onChange({ formatted_address: address, latitude: coords.latitude, longitude: coords.longitude, place_id: placeId, ...parts })
      } catch (failure) { if (attempt === epoch.current) setError(failure) }
      finally { pending.current = false; setBusy(false) }
    }, () => {
      if (attempt === epoch.current) setError(new Error('Could not get your location. Enter it manually or try again.'))
      pending.current = false; setBusy(false)
    }, { timeout: 10000, maximumAge: 60000 })
  }
  return <div className="gw-api-stack gw-location-field">
    <Field name="formatted_address" label={copy('Address / location', 'پتہ / مقام')} value={value.formatted_address} required={required} maxLength={500} autoComplete="street-address" disabled={disabled || busy} error={errors.formatted_address}
      onChange={(event) => { const address = event.target.value; onChange({ formatted_address: address, latitude: null, longitude: null, place_id: '' }); setSearch(address) }} />
    {suggestions.length > 0 && <ul className="gw-place-suggestions" aria-label={copy('Suggested addresses', 'تجویز کردہ پتے')}>
      {suggestions.map((item) => <li key={item.placePrediction.placeId}><button type="button" disabled={disabled || busy} onClick={() => choose(item.placePrediction)}>{item.placePrediction.text.toString()}</button></li>)}
    </ul>}
    <div className="gw-api-actions">
      <PendingButton type="button" className="gw-button gw-secondary" busy={busy} disabled={disabled} onClick={locate}>{copy('Use current location', 'موجودہ مقام استعمال کریں')}</PendingButton>
      <button type="button" className="gw-button gw-secondary" disabled={disabled || busy} aria-expanded={coordinates} onClick={() => setCoordinates(!coordinates)}>{copy('Coordinates', 'مقام کے اعداد')}</button>
    </div>
    {coordinates && <div className="gw-form-grid">{['latitude', 'longitude'].map((field) => <Field key={field} label={field === 'latitude' ? copy('Latitude', 'عرض بلد') : copy('Longitude', 'طول بلد')} type="number" step="any" min={field === 'latitude' ? -90 : -180} max={field === 'latitude' ? 90 : 180} value={value[field] ?? ''} disabled={disabled || busy} error={errors[field]} onChange={(event) => onChange({ ...value, [field]: event.target.value === '' ? null : Number(event.target.value), place_id: '' })} />)}</div>}
    {value.latitude != null && value.longitude != null && <p className="gw-api-muted">{copy('Location point saved with this address.', 'اس پتے کے ساتھ مقام محفوظ ہے۔')}</p>}
    {(errors.latitude || errors.longitude) && !coordinates && <p role="alert">{errors.latitude || errors.longitude}</p>}
    <ErrorNotice error={error} onRetry={() => { setSearch(value.formatted_address); setRevision((current) => current + 1) }} />
  </div>
}
