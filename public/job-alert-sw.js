self.addEventListener('push', event => {
  let data
  try { data = event.data.json() } catch { return }
  if (!Number.isSafeInteger(data.job) || data.job < 1) return
  event.waitUntil(self.registration.showNotification('GharWork', {
    body: 'A customer posted a job near you. Open it to see the details.',
    icon: '/gw.png',
    tag: 'gharwork-job-' + data.job,
    data: { job: data.job },
  }))
})

self.addEventListener('notificationclick', event => {
  event.notification.close()
  const job = event.notification.data?.job
  if (!Number.isSafeInteger(job) || job < 1) return
  event.waitUntil(clients.openWindow('/#jobs/' + job))
})
