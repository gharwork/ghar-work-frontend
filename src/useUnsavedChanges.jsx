import { useEffect, useRef, useState } from 'react'
import { Modal, useCopy } from './Ui.jsx'
import { requestNavigation } from './navigation.js'

export function useUnsavedChanges(dirty, busy = false) {
  const copy = useCopy()
  const saved = useRef(false)
  const [leave, setLeave] = useState(null)
  useEffect(() => {
    const navigate = (event) => {
      if (saved.current || (!dirty && !busy)) return
      event.preventDefault()
      if (!busy) setLeave(() => event.detail.proceed)
    }
    const unload = (event) => { if (!saved.current && (dirty || busy)) { event.preventDefault(); event.returnValue = '' } }
    window.addEventListener('gw:before-navigate', navigate)
    window.addEventListener('beforeunload', unload)
    return () => { window.removeEventListener('gw:before-navigate', navigate); window.removeEventListener('beforeunload', unload) }
  }, [dirty, busy])
  return { saved, navigate: requestNavigation, dialog: leave && <Modal title={copy('Discard unsaved changes?', 'غیر محفوظ تبدیلیاں ختم کریں؟')} onClose={() => setLeave(null)}>
    <div className="gw-padded-panel gw-api-stack"><p>{copy('Information entered in this form will be lost.', 'اس فارم میں درج معلومات ختم ہو جائیں گی۔')}</p><div className="gw-api-actions">
      <button className="gw-button gw-secondary" onClick={() => setLeave(null)}>{copy('Keep editing', 'ترمیم جاری رکھیں')}</button>
      <button className="gw-button gw-danger" onClick={() => { saved.current = true; const proceed = leave; setLeave(null); proceed() }}>{copy('Discard changes', 'تبدیلیاں ختم کریں')}</button>
    </div></div></Modal> }
}
