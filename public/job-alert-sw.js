self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate' || event.request.method !== 'GET') return
  event.respondWith(fetch(event.request).catch(() => new Response(
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GharWork is offline</title><main><h1>GharWork is offline</h1><p>Reconnect to the internet and reload this page.</p></main></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } },
  )))
})

self.addEventListener('push', event => {
  let data
  try { data = event.data.json() } catch { return }
  if (!Number.isSafeInteger(data.job) || data.job < 1) return
  const worker = Number.isSafeInteger(data.worker) && data.worker > 0 ? data.worker : null
  event.waitUntil(self.registration.showNotification('GharWork', {
    body: worker ? 'A nearby professional matches one of your open jobs.' : 'A customer posted a job near you. Open it to see the details.',
    icon: '/gw.png',
    tag: worker ? 'gharwork-match-' + data.alert : 'gharwork-job-' + data.job,
    data: { job: data.job, worker },
  }))
})

self.addEventListener('notificationclick', event => {
  event.notification.close()
  const job = event.notification.data?.job
  const worker = event.notification.data?.worker
  if (!Number.isSafeInteger(job) || job < 1) return
  const path = Number.isSafeInteger(worker) && worker > 0 ? '/worker/' + worker : '/jobs/' + job
  event.waitUntil(clients.openWindow(path))
})
