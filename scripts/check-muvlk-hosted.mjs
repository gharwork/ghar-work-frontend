import assert from 'node:assert/strict'
import { generateKeyPairSync, randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { hostedConfig, hostedControl } from './muvlk-hosted-config.mjs'

const config = await hostedConfig()
const origin = process.env.CHAT_TEST_ORIGIN || 'http://localhost:5173'
const checks = []
const report = { control: config.control, origin, checks, syntheticParticipants: true, passed: false }
const output = 'artifacts/muvlk/hosted-preflight-' + Date.now() + '.json'
let session
try {
  session = await hostedControl(config, '/sessions', 'POST', { ttlSeconds: 120, maxParticipants: 2 }, randomUUID())
  assert.equal(session.appId, config.appId)
  assert.match(session.sessionId, /^[A-Za-z0-9_-]{43}$/)
  checks.push('Registered SDK API key creates a temporary session')
  const current = await hostedControl(config, '/sessions/' + session.sessionId)
  assert.equal(current.state, 'active')
  checks.push('Backend key reads the authoritative registry')
  const publicKey = type => generateKeyPairSync(type).publicKey.export({ format: 'der', type: 'spki' }).subarray(-32).toString('base64url')
  const grant = await hostedControl(config, '/sessions/' + session.sessionId + '/participants', 'POST', {
    participantId: 'gharwork_test', deviceId: randomUUID(), origin,
    authenticationPublicKey: publicKey('ed25519'), encryptionPublicKey: publicKey('x25519'),
    ttlSeconds: 60, operations: ['signaling:join', 'signaling:send'],
  })
  assert.equal(grant.origin, origin)
  assert.equal(grant.appId, config.appId)
  checks.push('Exact frontend origin permits a scoped synthetic device grant')
  report.passed = true
} catch (error) {
  report.error = error.message
  if (error.providerMessage) report.providerMessage = error.providerMessage
  process.exitCode = 1
} finally {
  if (session) {
    try {
      await hostedControl(config, '/sessions/' + session.sessionId, 'DELETE')
      checks.push('Temporary hosted session revoked after verification')
    } catch (error) { report.cleanupError = error.message; report.passed = false; process.exitCode = 1 }
  }
  await mkdir('artifacts/muvlk', { recursive: true })
  await writeFile(output, JSON.stringify(report, null, 2) + '\n')
  for (const check of checks) console.log('PASS ' + check)
  if (report.error) console.error(report.error, report.providerMessage || '')
  if (report.cleanupError) console.error(report.cleanupError)
  console.log('Report: ' + output)
}
