import Icon from '../../ChatIcon.jsx'
import { useCopy } from '../../Ui.jsx'

const FINAL_STATES = ['completed', 'failed', 'cancelled']
const percent = transfer => Math.round(transfer.transferred / Math.max(transfer.size, 1) * 100)

export default function LiveTransfers({ transfers, onAccept, onCancel, onDownload }) {
  const copy = useCopy()

  return transfers.map(transfer => <div className="gw-live-transfer" key={transfer.id}>
    <Icon name="file" />
    <span>
      <strong>{transfer.name}</strong>
      <small>{transfer.state} · {percent(transfer)}% · {copy('Live transfer; download to keep', 'فائل محفوظ رکھنے کے لیے ڈاؤن لوڈ کریں')}</small>
    </span>
    {transfer.state === 'offered' && !transfer.outgoing &&
      <button className="gw-button gw-primary" onClick={() => onAccept(transfer.id)}>Accept file</button>}
    {!FINAL_STATES.includes(transfer.state) &&
      <button className="gw-button gw-secondary" onClick={() => onCancel(transfer.id)}>Cancel transfer</button>}
    {transfer.state === 'completed' && !transfer.outgoing &&
      <button className="gw-button gw-secondary" onClick={() => onDownload(transfer.id)}>Download file</button>}
  </div>)
}
