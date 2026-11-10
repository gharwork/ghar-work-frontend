import { getHealth } from './api.js'
import { useRemote } from './ApiUi.jsx'
import { useCopy } from './Ui.jsx'

export default function ServiceStatus() {
  const copy = useCopy()
  const health = useRemote(getHealth)
  if (health.loading || (!health.error && health.data?.healthy)) return null
  return <div className="gw-service-status" role="status">
    <span>{copy('GharWork is temporarily unavailable. Please try again shortly.', 'گھر ورک فی الحال دستیاب نہیں ہے۔ کچھ دیر بعد دوبارہ کوشش کریں۔')}</span>
    <button type="button" className="gw-button gw-secondary" onClick={health.retry}>{copy('Check again', 'دوبارہ چیک کریں')}</button>
  </div>
}
