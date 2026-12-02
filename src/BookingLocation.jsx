import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { request } from './api.js'
import { useCopy } from './Ui.jsx'
import { locateDevice } from './location.js'

const Sharing = createContext(null)
const LiveMap = lazy(() => import('./BookingLocationMap.jsx'))
const endpoint = id => '/bookings/' + id + '/live-location/'
const update = (id, method, body) => request(endpoint(id), { auth: true, method, body })

export function BookingSharingProvider({ children }) {
  const copy = useCopy()
  const active = useRef(null)
  const [bookingId, setBookingId] = useState(null)
  const [status, setStatus] = useState('')
  const stop = useCallback(() => {
    const current = active.current
    active.current = null
    if (current) {
      clearTimeout(current.timer)
      current.controller.abort()
      if (current.session) update(current.id, 'DELETE', { session: current.session }).catch(() => {})
    }
    setBookingId(null)
    setStatus('')
  }, [])
  useEffect(() => {
    window.addEventListener('pagehide', stop)
    return () => { window.removeEventListener('pagehide', stop); stop() }
  }, [stop])
  const start = async id => {
    stop()
    if (!navigator.geolocation) { setStatus('unavailable'); return }
    const current = { id, controller: new AbortController() }
    active.current = current
    setBookingId(id)
    setStatus('waiting')
    const getPoint = async () => {
      try {
        const position = await locateDevice({ signal: current.controller.signal, maximumAge: 5000 })
        if (active.current !== current) return
        if (!current.session) {
          current.session = (await update(id, 'POST')).data.session
          if (active.current !== current) {
            await update(id, 'DELETE', { session: current.session })
            return
          }
        }
        const { latitude, longitude, accuracy } = position.coords
        await update(id, 'PUT', { session: current.session, latitude, longitude, accuracy,
          observed_at: new Date(position.timestamp).toISOString() })
        if (current === active.current) setStatus('sharing')
      } catch (error) {
        if (current !== active.current) return
        if (error.code === 1) { stop(); setStatus('denied'); return }
        if ([401, 403, 404, 409].includes(error.status)) { stop(); setStatus('ended'); return }
        setStatus('retrying')
      }
      if (current === active.current) current.timer = setTimeout(getPoint, 10000)
    }
    getPoint()
  }
  const messages = {
    waiting: copy('Finding your location…', 'آپ کا مقام تلاش ہو رہا ہے…'),
    sharing: copy('Live location sharing is on.', 'لائیو مقام شیئر ہو رہا ہے۔'),
    retrying: copy('Waiting for a fresh location or connection…', 'تازہ مقام یا کنکشن کا انتظار ہے…'),
    denied: copy('Enable location access in your browser to share your trip.', 'مقام شیئر کرنے کے لیے براؤزر میں اجازت دیں۔'),
    unavailable: copy('This browser cannot share your location.', 'یہ براؤزر مقام شیئر نہیں کر سکتا۔'),
    ended: copy('Location sharing has ended.', 'مقام شیئر کرنا بند ہو گیا ہے۔'),
  }
  return <Sharing.Provider value={{ bookingId, start, stop, message: messages[status] }}>
    {bookingId != null && <div className="gw-trip-banner" role="status">
      <span>{copy('Booking', 'بکنگ')} #{bookingId} · {messages[status]}</span>
      <button className="gw-button gw-secondary" onClick={stop}>{copy('Stop sharing', 'شیئرنگ بند کریں')}</button>
    </div>}
    {children}
  </Sharing.Provider>
}

export function BookingLocationPanel({ booking, worker }) {
  const copy = useCopy()
  const sharing = useContext(Sharing)
  const [sample, setSample] = useState(null)
  const point = sample?.id === booking.id ? sample.point : null
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (worker) return
    const controller = new AbortController()
    let timer
    const refresh = async () => {
      try {
        const { data } = await request(endpoint(booking.id), { auth: true, signal: controller.signal })
        if (!controller.signal.aborted) { setSample({ id: booking.id, point: data }); setFailed(false) }
      } catch (error) {
        if (!controller.signal.aborted) {
          if ([401, 403, 404].includes(error.status)) setSample(null)
          setFailed(true)
        }
      }
      if (!controller.signal.aborted) timer = setTimeout(refresh, 8000)
    }
    refresh()
    return () => { controller.abort(); clearTimeout(timer) }
  }, [booking.id, worker])
  const fresh = point && Date.now() - Date.parse(point.updated_at) < 120000
  return <section className="gw-panel gw-padded-panel gw-api-stack">
    <h2>{copy('Worker arrival', 'ورکر کی آمد')}</h2>
    {worker ? <>
      <p>{copy('Share your trip with this customer. Keep GharWork open for updates.', 'اس کسٹمر کے ساتھ اپنا سفر شیئر کریں۔ تازہ مقام کے لیے گھر ورک کھلا رکھیں۔')}</p>
      {sharing.bookingId !== booking.id && <button className="gw-button gw-secondary" onClick={() => sharing.start(booking.id)}>
        {copy('Share live location', 'لائیو مقام شیئر کریں')}
      </button>}
      {!sharing.bookingId && sharing.message && <p role="status">{sharing.message}</p>}
    </> : <>
      {fresh ? <>
        <Suspense fallback={null}><LiveMap point={point} booking={booking} /></Suspense>
        {point.distance_km != null && <p>{point.distance_km < 0.1 ? copy('Within 100 m of the job.', 'کام کے مقام سے 100 میٹر کے اندر۔') :
          copy(`${point.distance_km} km away in a straight line. Rough arrival estimate: ${Math.max(1, Math.ceil(point.distance_km / 30 * 60))}–${Math.max(2, Math.ceil(point.distance_km / 15 * 60))} min at 15–30 km/h. Traffic and the route can change this.`,
            `سیدھا فاصلہ ${point.distance_km} کلومیٹر۔ 15 سے 30 کلومیٹر فی گھنٹہ کے حساب سے اندازاً ${Math.max(1, Math.ceil(point.distance_km * 2))} سے ${Math.max(2, Math.ceil(point.distance_km * 4))} منٹ۔ راستہ اور ٹریفک وقت بدل سکتے ہیں۔`)}</p>}
        <small>{copy('Last update', 'آخری اپ ڈیٹ')} · {new Date(point.updated_at).toLocaleTimeString()} · ±{Math.round(point.accuracy)} m</small>
      </> : <p>{copy('Waiting for the worker to share a fresh location.', 'ورکر کے تازہ مقام کا انتظار ہے۔')}</p>}
      {failed && <p role="status">{copy('Reconnecting for location updates…', 'مقام کی تازہ معلومات کے لیے دوبارہ کنکشن ہو رہا ہے…')}</p>}
    </>}
  </section>
}
