import { GOOGLE_CLIENT_ID } from './config.js'

// Loads Google Identity Services, initializes it once, and keeps the latest
// credential handler. Returns the `google` namespace, or null if the client id
// has not been set yet.

const GSI_SRC = 'https://accounts.google.com/gsi/client'

let scriptPromise = null
let initialized = false
let handler = null // latest onCredential callback

function loadScript() {
  if (scriptPromise) return scriptPromise
  scriptPromise = new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve(window.google)
    const s = document.createElement('script')
    s.src = GSI_SRC
    s.async = true
    s.defer = true
    const fail = () => {
      clearTimeout(timer)
      s.remove()
      reject(new Error('Could not load Google Identity Services'))
    }
    const timer = setTimeout(fail, 12000)
    s.onload = () => {
      clearTimeout(timer)
      if (window.google?.accounts?.id) resolve(window.google)
      else fail()
    }
    s.onerror = fail
    document.head.appendChild(s)
  })
  scriptPromise = scriptPromise.catch((error) => { scriptPromise = null; throw error })
  return scriptPromise
}

export async function initGoogle(onCredential) {
  handler = onCredential
  if (!GOOGLE_CLIENT_ID) {
    console.warn(
      '[Google] GOOGLE_CLIENT_ID set nahi hai — src/config.js me ya .env (VITE_GOOGLE_CLIENT_ID) me paste karein.'
    )
    return null
  }
  const google = await loadScript()
  if (!initialized) {
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (resp) => {
        if (resp?.credential) handler?.(resp.credential)
      },
      ux_mode: 'popup',
      auto_select: false,
    })
    initialized = true
  }
  return google
}
