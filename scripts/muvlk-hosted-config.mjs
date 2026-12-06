import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

export async function hostedConfig() {
  const values = { ...process.env }
  const envFile = process.env.MUVLK_ENV_FILE || (!values.MUVLK_API_KEY && resolve(process.env.GHARWORK_BACKEND_ROOT || (existsSync('ghar-work-backend') ? 'ghar-work-backend' : '../ghar-work-backend'), '.env'))
  if (envFile) {
    const content = await readFile(resolve(envFile), 'utf8')
    for (const line of content.split(/\r?\n/)) {
      const match = line.match(/^(MUVLK_[A-Z_]+)=(.*)$/)
      if (match && !values[match[1]]) values[match[1]] = match[2].trim().replace(/^(['"])(.*)\1$/, '$2')
    }
  }
  const origin = values.MUVLK_CONTROL_URL || values.MUVLK_CONTROL_ORIGIN || 'https://muvlk.onrender.com'
  const url = new URL(origin)
  if (url.protocol !== 'https:' || url.origin !== origin || url.username || url.password)
    throw new Error('Hosted control must be an exact HTTPS origin.')
  if (!/^app_[A-Za-z0-9_-]+$/.test(values.MUVLK_APP_ID || '') || !/^muvlk_sk_[a-f0-9]{64}$/.test(values.MUVLK_API_KEY || ''))
    throw new Error('Supply the registered MUVLK_APP_ID and backend MUVLK_API_KEY through MUVLK_ENV_FILE or the environment.')
  return { appId: values.MUVLK_APP_ID, apiKey: values.MUVLK_API_KEY, control: origin,
    signaling: values.MUVLK_SIGNALING_URL || origin.replace(/^https:/, 'wss:') + '/v1' }
}

export async function hostedControl(config, path, method = 'GET', body, idempotencyKey) {
  if (!/^\/sessions(?:\/[A-Za-z0-9_-]{43}(?:\/participants)?)?$/.test(path) || !['GET', 'POST', 'DELETE'].includes(method))
    throw new Error('Hosted checks are restricted to disposable SDK sessions and device enrollment.')
  const response = await fetch(config.control + '/api/v1/integration' + path, {
    method, redirect: 'error', signal: AbortSignal.timeout(20000),
    headers: { Authorization: 'Bearer ' + config.apiKey, 'X-Muvlk-Application': config.appId,
      ...(body ? { 'Content-Type': 'application/json' } : {}), ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  const value = await response.json().catch(() => ({}))
  if (!response.ok || value.success !== true || !value.data) {
    const code = String(value.error?.code || 'invalid_response').replace(/[^a-z_]/gi, '').slice(0, 80)
    const error = new Error(`Hosted Muvlk ${method} ${path}: HTTP ${response.status} (${code}).`)
    error.status = response.status
    error.sessionMissing = response.status === 404 && value.error?.code === 'not_found' && value.error?.message === 'Session not found.'
    error.providerMessage = String(value.error?.message || '').replaceAll(config.apiKey, '[redacted]').slice(0, 250)
    throw error
  }
  return value.data
}
