import { useEffect, useId, useState } from 'react'
import { X } from 'lucide-react'
import { useCopy } from './Ui.jsx'
import { registerJobWorker } from './jobPush.js'
import { Button } from './components/ui/button'
import './install-app.css'

const dismissalKey = 'gw:install-dismissed'

function wasDismissed() {
  try { return sessionStorage.getItem(dismissalKey) === '1' } catch { return false }
}

function manualInstallMode() {
  const { userAgent, platform, maxTouchPoints } = navigator
  if (/iPhone|iPad|iPod/.test(userAgent) || (platform === 'MacIntel' && maxTouchPoints > 1)) return 'ios'
  const safariVersion = userAgent.match(/Version\/(\d+).*Safari\//)?.[1]
  if (/Macintosh/.test(userAgent) && Number(safariVersion) >= 17) return 'mac'
  return null
}

export default function InstallAppPrompt() {
  const copy = useCopy()
  const labelId = useId()
  const stepsId = useId()
  const [manual] = useState(manualInstallMode)
  const [offer, setOffer] = useState(null)
  const [showSteps, setShowSteps] = useState(false)
  const [installed, setInstalled] = useState(() => navigator.standalone || window.matchMedia('(display-mode: standalone)').matches)
  const [dismissed, setDismissed] = useState(wasDismissed)

  useEffect(() => {
    const displayMode = window.matchMedia('(display-mode: standalone)')
    const onOffer = event => {
      event.preventDefault()
      setOffer(event)
    }
    const onInstall = () => {
      setInstalled(true)
      setOffer(null)
    }
    const onDisplayChange = event => { if (event.matches) onInstall() }
    window.addEventListener('beforeinstallprompt', onOffer)
    window.addEventListener('appinstalled', onInstall)
    displayMode.addEventListener?.('change', onDisplayChange)
    if (window.isSecureContext && 'serviceWorker' in navigator) registerJobWorker().catch(() => {})
    return () => {
      window.removeEventListener('beforeinstallprompt', onOffer)
      window.removeEventListener('appinstalled', onInstall)
      displayMode.removeEventListener?.('change', onDisplayChange)
    }
  }, [])

  if (installed || dismissed || (!offer && !manual)) return null

  function dismiss() {
    setDismissed(true)
    try { sessionStorage.setItem(dismissalKey, '1') } catch {}
  }

  async function install() {
    if (!offer) {
      setShowSteps(value => !value)
      return
    }
    try {
      await offer.prompt()
      dismiss()
    } catch {
      setOffer(null)
    }
  }

  return (
    <aside className="gw-install-prompt ui-scope" aria-labelledby={labelId}>
      <img src="/gw-192.png" alt="" width="40" height="40" />
      <strong id={labelId}>{copy('GharWork app', 'گھر ورک ایپ')}</strong>
      <Button type="button" size="sm" onClick={install} aria-controls={offer ? undefined : stepsId} aria-expanded={offer ? undefined : showSteps}>
        {copy('Install app', 'ایپ انسٹال کریں')}
      </Button>
      <Button type="button" variant="ghost" size="icon" onClick={dismiss} aria-label={copy('Dismiss install prompt', 'انسٹال کا پیغام بند کریں')}>
        <X aria-hidden="true" />
      </Button>
      <div id={stepsId} className="gw-install-steps" aria-live="polite">
        {showSteps && (manual === 'ios'
          ? copy('Tap Share, choose Add to Home Screen, then tap Add.', 'شیئر دبائیں، ہوم اسکرین میں شامل کریں چنیں، پھر شامل کریں دبائیں۔')
          : copy('Open File, choose Add to Dock, then click Add.', 'فائل مینو کھولیں، ڈاک میں شامل کریں چنیں، پھر شامل کریں دبائیں۔'))}
      </div>
    </aside>
  )
}
