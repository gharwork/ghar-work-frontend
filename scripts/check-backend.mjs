import { mkdir, writeFile } from 'node:fs/promises'

const base = process.env.CHECK_API_BASE_URL || 'https://ghar-work-backend-develop.vercel.app'
const observations = await Promise.all(['/', '/api/v1/roles/', '/api/v1/categories/', '/api/v1/profiles/customers/', '/api/v1/profiles/workers/', '/api/v1/customer/job-listings/', '/api/v1/worker/job-listings/', '/api/v1/bookings/'].map(async (path) => {
  try {
    const response = await fetch(base + path, { signal: AbortSignal.timeout(20000), headers: { Accept: 'application/json' } })
    const payload = await response.json().catch(() => null)
    return { path, status: response.status, contentType: response.headers.get('content-type'), message: payload?.message, service: payload?.status, database: payload?.database?.status }
  } catch (error) { return { path, error: error.name === 'TimeoutError' ? 'Request timed out' : 'Request failed' } }
}))
for (const origin of (process.env.CHECK_CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173,http://127.0.0.1:5187').split(',')) {
  try {
    const response = await fetch(`${base}/api/v1/auth/google/`, { method: 'OPTIONS', signal: AbortSignal.timeout(10000), headers: { Origin: origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' } })
    observations.push({ path: '/api/v1/auth/google/', method: 'OPTIONS', origin, status: response.status, allowOrigin: response.headers.get('access-control-allow-origin'), allowHeaders: response.headers.get('access-control-allow-headers') })
  } catch { observations.push({ method: 'OPTIONS', origin, error: 'Preflight failed' }) }
}
const report = { testedAt: new Date().toISOString(), backend: base, authenticated: false, observations }
await mkdir('artifacts/ui', { recursive: true })
await writeFile('artifacts/ui/final-backend-readonly-results.json', JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))
