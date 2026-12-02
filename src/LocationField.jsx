import { googleAddress, lookupOpenStreetMap } from './reverseAddress.js'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { GOOGLE_MAPS_API_KEY } from './config.js'
import { ErrorNotice, Field, PendingButton } from './ApiUi.jsx'
import { useCopy } from './Ui.jsx'
import { hasLocationPoint, locateDevice } from './location.js'

let mapsFlight
const LocationMap = lazy(() => import('./LocationMap.jsx'))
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
export default function LocationField({ value, onChange, disabled, errors = {}, required = false, profileAddress = false }) {
  const copy = useCopy()
  const [suggestions, setSuggestions] = useState([])
  const [search, setSearch] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [mapOpen, setMapOpen] = useState(false)
  const session = useRef(null)
  const active = useRef(null)
  const pickedPin = useRef(false)
  const typedAddress = useRef(false)
  const hasPoint = hasLocationPoint(value)
  useEffect(() => {
    if (!GOOGLE_MAPS_API_KEY || search.trim().length < 3) return
    let current = true
    const timer = setTimeout(async () => {
      try {
        const maps = await loadMaps()
        const { AutocompleteSuggestion, AutocompleteSessionToken } = await maps.importLibrary('places')
        if (!current) return
        session.current ||= new AutocompleteSessionToken()
        const result = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: search, sessionToken: session.current, includedRegionCodes: ['pk'],
        })
        if (current) setSuggestions(result.suggestions)
      } catch {
        // A failed suggestion must leave manual entry available.
        if (current) setSuggestions([])
      }
    }, 350)
    return () => { current = false; clearTimeout(timer) }
  }, [search])
  useEffect(() => () => active.current?.abort(), [])

  function cancelLookup() {
    active.current?.abort()
    active.current = null
    setSuggestions([])
    setBusy(false)
    setError(null)
  }
  function edit(field, text) {
    cancelLookup()
    typedAddress.current = true
    setSearch(field === 'city' ? '' : text)
    const update = { [field]: text, place_id: '' }
    if (!pickedPin.current) Object.assign(update, { latitude: null, longitude: null })
    if (profileAddress) {
      update.formatted_address = [field === 'address_line' ? text : value.address_line,
        field === 'city' ? text : value.city].map(part => part?.trim()).filter(Boolean).join(', ')
    }
    onChange(update)
  }
  function applyAddress(address, point) {
    const update = { formatted_address: address.formatted_address, place_id: address.place_id, ...point }
    if (profileAddress) Object.assign(update, { address_line: address.address_line, city: address.city })
    onChange(update)
  }
  async function runLookup(task) {
    cancelLookup()
    setSearch('')
    setBusy(true)
    const controller = new AbortController()
    active.current = controller
    const timeout = setTimeout(() => {
      if (active.current !== controller) return
      controller.abort()
      active.current = null
      setBusy(false)
      setError(new Error(copy('Location lookup timed out. Try again or enter your address.', 'وقت ختم ہو گیا۔ دوبارہ کوشش کریں یا اپنا پتہ لکھیں۔')))
    }, 24000)
    try {
      await task(controller.signal)
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure)
    } finally {
      clearTimeout(timeout)
      if (active.current === controller) {
        active.current = null
        setBusy(false)
      }
    }
  }
  function choose(prediction) {
    runLookup(async signal => {
      const place = prediction.toPlace()
      await place.fetchFields({ fields: ['id', 'formattedAddress', 'location', 'addressComponents'] })
      if (signal.aborted) return
      pickedPin.current = false
      typedAddress.current = false
      applyAddress(googleAddress(place.addressComponents, place.formattedAddress || prediction.text.toString(), place.id),
        { latitude: place.location?.lat() ?? null, longitude: place.location?.lng() ?? null })
      session.current = null
    })
  }
  async function resolvePoint(point, signal) {
    pickedPin.current = true
    if (typedAddress.current && value.formatted_address?.trim()) {
      onChange({ ...point, place_id: '' })
      return
    }
    applyAddress({ formatted_address: '', address_line: '', city: '', place_id: '' }, point)
    let address
    if (GOOGLE_MAPS_API_KEY) {
      let timer
      try {
        const googleLookup = async () => {
          const maps = await loadMaps()
          const { Geocoder } = await maps.importLibrary('geocoding')
          if (signal.aborted) return
          const result = await new Geocoder().geocode({ location: { lat: point.latitude, lng: point.longitude } })
          const match = result.results[0]
          if (match?.formatted_address) return googleAddress(match.address_components, match.formatted_address, match.place_id)
        }
        address = await Promise.race([googleLookup(), new Promise(resolve => { timer = setTimeout(resolve, 3500) })])
      } catch { /* The second provider can still resolve the point. */ }
      finally { clearTimeout(timer) }
    }
    if (signal.aborted) return
    if (!address) {
      try {
        address = await lookupOpenStreetMap(point, AbortSignal.any([signal, AbortSignal.timeout(4000)]))
      } catch { /* The selected pin is ready to save. */ }
    }
    if (address && !signal.aborted) applyAddress(address, point)
  }
  function locate() {
    runLookup(async signal => {
      let position
      try {
        position = await locateDevice({ signal })
      } catch {
        throw new Error(copy('Could not find your location. Choose on the map or enter your address.', 'مقام نہیں ملا۔ نقشے سے چنیں یا اپنا پتہ لکھیں۔'))
      }
      if (!signal.aborted) await resolvePoint({ latitude: position.coords.latitude, longitude: position.coords.longitude }, signal)
    })
  }

  return <div className="gw-api-stack gw-location-field">
    <div className={profileAddress ? 'gw-form-grid' : undefined}>
      <Field name={profileAddress ? 'address_line' : 'formatted_address'}
        label={profileAddress ? copy('Area / street address', 'علاقہ / گلی کا پتہ') : copy('Address / location', 'پتہ / مقام')}
        value={profileAddress ? value.address_line : value.formatted_address} required={profileAddress && !hasPoint}
        maxLength={profileAddress ? 255 : 500} autoComplete="address-line1" disabled={disabled}
        error={profileAddress ? errors.address_line : errors.formatted_address}
        onChange={event => edit(profileAddress ? 'address_line' : 'formatted_address', event.target.value)} />
      {profileAddress && <Field name="city" label={copy('City', 'شہر')} required={!hasPoint} maxLength={100} autoComplete="address-level2"
        value={value.city} disabled={disabled} error={errors.city} onChange={event => edit('city', event.target.value)} />}
    </div>
    {suggestions.length > 0 && <ul className="gw-place-suggestions" aria-label={copy('Suggested addresses', 'تجویز کردہ پتے')}>
      {suggestions.map(item => <li key={item.placePrediction.placeId}><button type="button" disabled={disabled || busy}
        onClick={() => choose(item.placePrediction)}>{item.placePrediction.text.toString()}</button></li>)}
    </ul>}
    <div className="gw-api-actions">
      <PendingButton type="button" className="gw-button gw-secondary" busy={busy} disabled={disabled} onClick={locate}>{copy('Use current location', 'موجودہ مقام استعمال کریں')}</PendingButton>
      <button type="button" className="gw-button gw-secondary" disabled={disabled || busy} aria-expanded={mapOpen} onClick={() => setMapOpen(!mapOpen)}>{copy('Choose on map', 'نقشے سے چنیں')}</button>
      {hasPoint && <button type="button" className="gw-button gw-secondary" disabled={disabled} onClick={() => {
        cancelLookup()
        pickedPin.current = false
        onChange({ latitude: null, longitude: null, place_id: '' })
      }}>{copy('Remove pin', 'پن ہٹائیں')}</button>}
    </div>
    {mapOpen && !disabled && <Suspense fallback={<p role="status">{copy('Loading map…', 'نقشہ لوڈ ہو رہا ہے…')}</p>}>
      <LocationMap value={value} onSelect={point => { setMapOpen(false); runLookup(signal => resolvePoint(point, signal)) }} />
    </Suspense>}
    <p className="gw-api-muted" role="status">{hasPoint
      ? copy('Map pin selected', 'نقشے پر مقام منتخب ہے')
      : required && copy('Enter an address or choose a map pin', 'پتہ لکھیں یا نقشے سے مقام چنیں')}</p>
    <small className="gw-api-muted">{copy('Address lookup', 'پتہ تلاش کریں')} · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a></small>
    {(errors.latitude || errors.longitude) && <p role="alert">{errors.latitude || errors.longitude}</p>}
    <ErrorNotice error={error} />
  </div>
}
