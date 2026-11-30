import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useCopy } from './Ui.jsx'

export default function BookingLocationMap({ point, booking }) {
  const copy = useCopy()
  const element = useRef(null)
  const map = useRef(null)
  const marker = useRef(null)
  const first = useRef(point)
  useEffect(() => {
    const view = L.map(element.current, { scrollWheelZoom: false })
    const origin = [first.current.latitude, first.current.longitude]
    const points = [origin]
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(view)
    if (booking.latitude != null && booking.longitude != null) {
      const destination = [booking.latitude, booking.longitude]
      L.circleMarker(destination, { radius: 7, color: '#475569', fillOpacity: 1 }).bindTooltip(copy('Job address', 'کام کا پتہ')).addTo(view)
      points.push(destination)
    }
    marker.current = L.circleMarker(origin, { radius: 9, color: '#4c1d95', fillOpacity: 1 }).bindTooltip(copy('Worker', 'ورکر')).addTo(view)
    view.fitBounds(points, { maxZoom: 15, padding: [24, 24] })
    map.current = view
    return () => { view.remove(); map.current = null }
  }, [booking.id, booking.latitude, booking.longitude])
  useEffect(() => {
    const position = [point.latitude, point.longitude]
    marker.current?.setLatLng(position)
    if (map.current && !map.current.getBounds().contains(position)) map.current.panTo(position, { animate: false })
  }, [point.latitude, point.longitude])
  return <div ref={element} className="gw-trip-map" aria-label={copy('Worker and job location map', 'ورکر اور کام کا نقشہ')} />
}
