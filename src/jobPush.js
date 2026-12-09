import { request } from './api.js'

const path = role => role === 'CUSTOMER' ? '/customer/push-device/' : '/worker/push-device/'
export const supportsPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
export const registerJobWorker = () => navigator.serviceWorker.register('/job-alert-sw.js')

export async function getDeviceSubscription() {
  if (!supportsPush()) return null
  const registration = await navigator.serviceWorker.getRegistration('/')
  return registration?.pushManager.getSubscription() || null
}

export async function turnOffJobPush(role) {
  const subscription = await getDeviceSubscription()
  if (!subscription) return
  const endpoint = subscription.endpoint
  await subscription.unsubscribe()
  await request(path(role), { auth: true, method: 'DELETE', body: { endpoint } })
}

export async function turnOnJobPush(publicKey, role) {
  const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission()
  if (permission !== 'granted') return false
  await registerJobWorker()
  const registration = await navigator.serviceWorker.ready
  const bytes = Uint8Array.from(atob(publicKey.replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0))
  let subscription = await registration.pushManager.getSubscription()
  if (!subscription) subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes })
  try {
    const { endpoint, keys } = subscription.toJSON()
    await request(path(role), { auth: true, method: 'PUT', body: { endpoint, ...keys } })
    return true
  } catch (error) {
    await subscription.unsubscribe()
    throw error
  }
}
