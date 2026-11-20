import { mkdir, writeFile } from 'node:fs/promises'
import { hostedConfig } from './muvlk-hosted-config.mjs'

// Query only the documented vendor API. Do not retain account identity or keys.
const config = await hostedConfig()
const report = { console: 'https://muvlk.vercel.app', control: config.control }
for (const [name, path, authorized] of [['key', '/api/v1/account', true], ['registry', '/api/integration-registry', false]]) {
  const response = await fetch(report.console + path, { redirect: 'error', signal: AbortSignal.timeout(20000),
    headers: authorized ? { Authorization: 'Bearer ' + config.apiKey } : {} })
  const body = await response.json().catch(() => ({}))
  report[name] = { status: response.status, ...(response.ok && authorized ? { permissions: body.permissions || [] }
    : { message: String(body.error || '').replaceAll(config.apiKey, '[redacted]').slice(0, 180) }) }
}
const output = 'artifacts/muvlk/hosted-registration-' + Date.now() + '.json'
await mkdir('artifacts/muvlk', { recursive: true })
await writeFile(output, JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))
console.log('Report: ' + output)
