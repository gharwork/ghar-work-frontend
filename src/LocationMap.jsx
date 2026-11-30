import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useCopy } from './Ui.jsx'

export default function LocationMap({ value, onSelect }) {
  const copy = useCopy()
  const element = useRef(null)
  const map = useRef(null)
  const initial = useRef(value)
  useEffect(() => {
    const { latitude, longitude } = initial.current
    const saved = latitude != null && longitude != null
    const view = L.map(element.current, { scrollWheelZoom: false })
      .setView(saved ? [latitude, longitude] : [30.4, 69.3], saved ? 15 : 5)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(view)
    view.on('click', event => view.panTo(event.latlng, { animate: false }))
    map.current = view
    return () => { view.remove(); map.current = null }
  }, [])
  return <div className="gw-api-stack">
    <p>{copy('Move the map until the pin marks your location. Use the arrow keys or tap a point.', 'نقشہ حرکت دیں یا کسی مقام پر ٹیپ کریں تاکہ نشان آپ کے پتے پر آ جائے۔')}</p>
    <div className="gw-location-map"><div ref={element} aria-label={copy('Choose location on map', 'نقشے پر مقام منتخب کریں')} /><span aria-hidden="true" /></div>
    <button type="button" className="gw-button gw-secondary" onClick={() => {
      const point = map.current.getCenter().wrap()
      onSelect({ latitude: Number(point.lat.toFixed(6)), longitude: Number(point.lng.toFixed(6)), place_id: '' })
    }}>{copy('Use this pin', 'یہ مقام منتخب کریں')}</button>
  </div>
}
