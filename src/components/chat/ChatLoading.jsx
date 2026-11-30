import { CheckCheck } from 'lucide-react'
import { useCopy } from '../../Ui.jsx'
import './chat-loading.css'

export default function ChatLoading({ compact = false }) {
  const copy = useCopy()
  return (
    <div className={compact ? 'gw-chat-loading compact' : 'gw-chat-loading'} role="status">
      <div className="gw-chat-drawing" aria-hidden="true">
        <div className="gw-chat-note"><span /><span /><CheckCheck size={16} /></div>
        <div className="gw-chat-reply"><i /><i /><i /></div>
      </div>
      <p>{copy('Loading your chat…', 'آپ کی گفتگو لوڈ ہو رہی ہے…')}</p>
    </div>
  )
}
