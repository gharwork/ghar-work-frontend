import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { randomBytes, createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { hostedConfig, hostedControl } from './muvlk-hosted-config.mjs'

const root = process.cwd()
const source = resolve(process.env.MUVLK_SOURCE || '../MuvlkSecrets/muvlk-call-ui')
const backend = resolve(process.env.GHARWORK_BACKEND_ROOT || '../ghar-work-backend')
const python = resolve(process.env.CHAT_TEST_PYTHON || 'artifacts/muvlk/venv/Scripts/python.exe')
const { chromium } = await import(pathToFileURL(resolve(process.env.QA_PLAYWRIGHT_MODULE || source + '/node_modules/playwright/index.mjs')))
const output = resolve('artifacts/muvlk/run-' + Date.now())
await mkdir(output, { recursive: true })
const remote = process.env.MUVLK_REMOTE === '1'
const hosted = remote ? await hostedConfig() : null
const secret = randomBytes(32).toString('base64url'), appId = hosted?.appId || 'gharwork-local'
const base = remote ? process.env.CHAT_TEST_ORIGIN || 'http://localhost:5173' : 'http://127.0.0.1:5188'
assert.ok(['127.0.0.1', 'localhost'].includes(new URL(base).hostname) && new URL(base).protocol === 'http:' && new URL(base).origin === base,
  'The synthetic GharWork frontend must stay on an exact loopback HTTP origin.')
const api = 'http://127.0.0.1:5189', control = hosted?.control || 'http://127.0.0.1:5190'
const windowsEnv = Object.fromEntries(Object.entries(process.env).filter(([key]) => /^(PATH|SYSTEMROOT|WINDIR|COMSPEC|TEMP|TMP|LOCALAPPDATA|APPDATA|USERPROFILE)$/i.test(key)))
const env = { ...windowsEnv, PYTHONUNBUFFERED: '1', PYTHONDONTWRITEBYTECODE: '1', PYTHONPATH: root + '/scripts;' + backend,
  ENVIRONMENT: 'development', DEBUG: 'False', GHARWORK_BACKEND_ROOT: backend, CHAT_TEST_DATABASE: output + '/test.sqlite3',
  MUVLK_APPLICATION_SECRET: remote ? '' : secret, MUVLK_APP_ID: appId, CHAT_TEST_ORIGIN: base, MUVLK_CONTROL_URL: control, MUVLK_SIGNALING_URL: hosted?.signaling || control.replace(/^http/, 'ws') + '/v1',
  DJANGO_SETTINGS_MODULE: 'chat_test_settings', VITE_API_BASE_URL: api, VITE_CHAT_MODE: 'muvlk' }
const children = [], checks = [], errors = []
let browser, logs = ''
let signaling
let seeded = false
let testBookingId
const backendEnv = remote ? { CHAT_TEST_HOSTED: '1', MUVLK_API_KEY: hosted.apiKey } : {}
function start(command, args, more = {}, cwd = root) {
  const child = spawn(command, args, { cwd, env: { ...env, ...more }, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
  child.stdout.on('data', data => { logs = (logs + data.toString()).slice(-20000) })
  child.stderr.on('data', data => { logs = (logs + data.toString()).slice(-20000) })
  children.push(child)
  return child
}
async function waitFor(url) {
  for (let i = 0; i < 100; i++) {
    try { const response = await fetch(url); if (response.ok) return } catch {}
    await new Promise(r => setTimeout(r, 200))
  }
  throw new Error('Local server did not start: ' + url + '\n' + logs)
}
async function until(fn, timeout = 25000) {
  const end = Date.now() + timeout
  while (Date.now() < end) { if (await fn()) return; await new Promise(r => setTimeout(r, 200)) }
  throw new Error('Condition timed out')
}
const button = (p, name) => p.getByRole('button', { name, exact: true })
const check = async (name, fn) => { await fn(); checks.push(name); console.log('PASS ' + name) }
const startSignaling = () => start(process.execPath, [source + '/services/signaling-server/server.js'], {
  NODE_PATH: resolve(process.env.MUVLK_NODE_MODULES || source + '/services/signaling-server/node_modules'),
  NODE_ENV: 'development', TRUST_PROXY: '0', PORT: '5190', SIGNALING_HOST: '127.0.0.1',
  MUVLK_INTEGRATION_ENABLED: '1', MUVLK_INTEGRATION_APPLICATIONS: JSON.stringify([{ appId, secretHash: createHash('sha256').update(secret).digest('hex'), origins: [base], maxParticipants: 2 }]),
  ALLOWED_ORIGINS: base, SELF_PING_URL: '', RENDER_EXTERNAL_URL: '', MAX_JOINS_PER_IP_PER_MINUTE: '200',
}, output)

try {
  if (remote) {
    // Authenticate without changing hosted state before starting the local fixture.
    try { await hostedControl(hosted, '/sessions/' + randomBytes(32).toString('base64url')) }
    catch (error) { if (!error.sessionMissing) throw error }
  }
  const build = start(process.execPath, [root + '/node_modules/vite/bin/vite.js', 'build', '--outDir', output + '/site'])
  assert.equal(await new Promise(r => build.on('exit', r)), 0, logs)
  const seed = start(python, ['scripts/seed-muvlk-test.py', output + '/sessions.json'], backendEnv)
  assert.equal(await new Promise(r => seed.on('exit', r)), 0, logs)
  seeded = true
  const { accounts, bookingId } = JSON.parse(await readFile(output + '/sessions.json', 'utf8'))
  testBookingId = bookingId
  if (remote) assert.ok(Number.isSafeInteger(bookingId) && bookingId > 2**45, 'Hosted fixtures need unique synthetic booking IDs.')
  if (!remote) signaling = startSignaling()
  start(python, [backend + '/manage.py', 'runserver', '127.0.0.1:5189', '--noreload', '--settings=chat_test_settings'], backendEnv, output)
  start(process.execPath, [root + '/node_modules/vite/bin/vite.js', 'preview', '--outDir', output + '/site', '--host', new URL(base).hostname, '--port', new URL(base).port, '--strictPort'])
  await Promise.all([waitFor(api + '/'), waitFor(base + '/')])
  browser = await chromium.launch({ executablePath: process.env.QA_BROWSER_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true,
    args: ['--disable-gpu', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] })
  async function pageFor(account) {
    const context = await browser.newContext({ permissions: ['camera', 'microphone'], viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
    await context.route('**/*', route => {
      const url = new URL(route.request().url())
      if ([base, api, control].includes(url.origin) || ['blob:', 'data:'].includes(url.protocol)) return route.continue()
      return route.abort()
    })
    await context.addInitScript(({ account, base }) => {
      if (location.origin !== base) return
      if (!sessionStorage.getItem('synthetic-installed')) {
        localStorage.setItem('gw_access', account.access); localStorage.setItem('gw_refresh', account.refresh)
        localStorage.setItem(`gw_profile_${account.id}_${account.role}`, String(account.profile))
        sessionStorage.setItem('synthetic-installed', '1')
      }
    }, { account, base })
    const page = await context.newPage()
    const pending = new Set()
    page.on('request', request => pending.add(request.url()))
    page.on('requestfinished', request => pending.delete(request.url()))
    page.on('requestfailed', request => { pending.delete(request.url()); console.log('Request failed:', new URL(request.url()).pathname, request.failure()?.errorText) })
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => { if (m.text().startsWith('GharWork chat diagnostic:') || m.text().startsWith('[Chat QA]')) console.log(m.text()) })
    try { await page.goto(base + '/#messages', { waitUntil: 'domcontentloaded' }) }
    catch (error) { console.log('Pending local requests:', [...pending].map(url => new URL(url).pathname)); throw error }
    await page.getByLabel('Chat passphrase', { exact: true }).waitFor({ timeout: 20000 })
    return page
  }
  const a = await pageFor(accounts.customer), b = await pageFor(accounts.worker)
  const password = 'Synthetic local vault passphrase 2026'
  async function unlock(page, create = false) {
    if (process.env.QA_CHAT_DIAGNOSTICS === '1') await page.evaluate(async () => {
      const sdk = await import('/vendor/muvlk/browser.js')
      if (sdk.DeviceVault.qaInstrumented) return
      sdk.DeviceVault.qaInstrumented = true
      const unlock = sdk.DeviceVault.unlock
      sdk.DeviceVault.unlock = async (...args) => {
        console.log('[Chat QA] vault unlock started')
        try {
          const vault = await unlock.apply(sdk.DeviceVault, args)
          console.log('[Chat QA] vault unlock completed: ' + vault.unlocked)
          vault.onLock(() => console.log('[Chat QA] vault locked'))
          return vault
        } catch (error) { console.log('[Chat QA] vault unlock failed: ' + error.code); throw error }
      }
      document.addEventListener('submit', () => console.log('[Chat QA] unlock form submitted'), true)
    })
    await page.getByLabel('Chat passphrase', { exact: true }).fill(password)
    await button(page, create ? 'Set up this device' : 'Unlock messages').click()
    await until(() => page.getByLabel('Message', { exact: true }).isEnabled(), 30000)
  }
  async function connected() { await until(async () => await button(a, 'Video call').isEnabled() && await button(b, 'Video call').isEnabled()) }
  await check('Initial authorization outage can retry without replacing the device vault', async () => {
    let failures = 0
    await a.route(`**/bookings/${bookingId}/authorize/`, route => {
      if (failures++ === 0) return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'Synthetic authority outage', data: null }) })
      return route.continue()
    })
    await unlock(a, true)
    await a.unroute(`**/bookings/${bookingId}/authorize/`)
    assert.ok(failures >= 2)
  })
  await check('Two real GharWork JWT sessions enroll with local Muvlk and establish encrypted WebRTC', async () => {
    await unlock(b, true); await connected()
  })
  const text = 'Private synthetic repair message 2026'
  await check('Encrypted text, device delivery, human read receipt and ciphertext persistence', async () => {
    await a.getByLabel('Message', { exact: true }).fill(text); await button(a, 'Send message').click()
    await b.getByText(text, { exact: true }).waitFor()
    await until(async () => await a.locator('.msg-message-meta[data-delivery="read"][data-persistence="synced"]').count() > 0)
    const scan = start(python, ['-c', 'import sqlite3,sys; c=sqlite3.connect(sys.argv[1]); rows=c.execute("select envelope from chat_ciphertext").fetchall(); assert len(rows)==2; assert not any(sys.argv[2] in r[0] for r in rows); print("ciphertext-only rows verified")', output + '/test.sqlite3', text])
    assert.equal(await new Promise(r => scan.on('exit', r)), 0, logs)
  })
  await check('Reload restores original device keys and encrypted history without duplicate display', async () => {
    await a.reload(); await unlock(a); await connected()
    await a.getByText(text, { exact: true }).waitFor()
    assert.equal(await a.getByText(text, { exact: true }).count(), 1)
  })
  await check('Sender saves ciphertext while receiver is absent; receiver later retrieves exactly one message', async () => {
    await b.goto('about:blank')
    await until(async () => !await button(a, 'Video call').isEnabled())
    await a.getByLabel('Message', { exact: true }).fill('Saved while receiver was offline')
    await button(a, 'Send message').click()
    await until(async () => await a.locator('.msg-message-meta[data-delivery="stored"][data-persistence="synced"]').count() > 0)
    await b.goto(base + '/#messages'); await unlock(b); await connected()
    await b.getByText('Saved while receiver was offline', { exact: true }).waitFor()
    assert.equal(await b.getByText('Saved while receiver was offline', { exact: true }).count(), 1)
  })
  await check('Provider replies while customer is offline and the same booking deep link restores encrypted history', async () => {
    await a.goto('about:blank')
    await until(async () => !await button(b, 'Video call').isEnabled())
    await b.getByLabel('Message', { exact: true }).fill('Provider reply while customer was offline')
    await button(b, 'Send message').click()
    await until(async () => await b.locator('.msg-message-meta[data-delivery="stored"][data-persistence="synced"]').count() > 0)
    await a.goto(base + '/#bookings/' + bookingId)
    await button(a, 'Open messages').click()
    assert.equal(new URL(a.url()).hash, '#messages/' + bookingId)
    await unlock(a); await connected()
    await a.getByText('Provider reply while customer was offline', { exact: true }).waitFor()
    assert.equal(await a.getByText('Provider reply while customer was offline', { exact: true }).count(), 1)
  })
  await check('Recipient-approved encrypted attachment produces the original download bytes', async () => {
    const bytes = Buffer.from('Synthetic encrypted attachment bytes')
    await a.getByLabel('Attach a file', { exact: true }).setInputFiles({ name: 'synthetic.txt', mimeType: 'text/plain', buffer: bytes })
    await button(b, 'Accept file').waitFor()
    assert.equal(await button(b, 'Download file').count(), 0)
    await button(b, 'Accept file').click()
    await button(b, 'Download file').waitFor()
    const downloaded = b.waitForEvent('download'); await button(b, 'Download file').click()
    const download = await downloaded
    assert.deepEqual(await readFile(await download.path()), bytes)
  })
  await check('A database outage preserves the sender encrypted outbox through reload and retries identical copies', async () => {
    await a.route('**/history/save/', route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'Synthetic storage outage', data: null }) }))
    await a.getByLabel('Message', { exact: true }).fill('Outbox survives storage outage and reload')
    await button(a, 'Send message').click()
    await b.getByText('Outbox survives storage outage and reload', { exact: true }).waitFor()
    await until(async () => await a.locator('.msg-message-meta[data-persistence="failed"]').count() > 0)
    await a.unroute('**/history/save/'); await a.reload(); await unlock(a); await connected()
    await until(async () => await a.locator('.msg-message-meta[data-persistence="synced"]').count() >= 3)
    assert.equal(await b.getByText('Outbox survives storage outage and reload', { exact: true }).count(), 1)
  })
  await check('Encrypted video call renders remote frames and supports mute/camera/end', async () => {
    await button(a, 'Video call').click(); await button(b, 'Accept call').click()
    for (const page of [a, b]) await until(() => page.getByLabel('Remote call media').evaluate(v => v.videoWidth > 0), 25000)
    await button(a, 'Mute').click(); await button(a, 'Camera off').click()
    assert.equal(await a.getByLabel('Your call preview').evaluate(v => v.srcObject.getAudioTracks()[0].enabled), false)
    assert.equal(await a.getByLabel('Your call preview').evaluate(v => v.srcObject.getVideoTracks()[0].enabled), false)
    await button(a, 'End call').click()
    await button(a, 'Close dialog').click(); await button(b, 'Close dialog').click()
  })
  await check('Network reconnection keeps history and does not resend delivered messages', async () => {
    await a.context().setOffline(true)
    await new Promise(r => setTimeout(r, 500))
    await a.context().setOffline(false)
    await connected()
    await a.getByLabel('Message', { exact: true }).fill('After reconnect'); await button(a, 'Send message').click()
    await b.getByText('After reconnect', { exact: true }).waitFor()
    assert.equal(await b.getByText(text, { exact: true }).count(), 1)
  })
  if (!remote) await check('Authority restart creates a fresh transport for the existing conversation and preserves history', async () => {
    const stopped = new Promise(resolve => signaling.once('exit', resolve))
    signaling.kill(); await stopped
    signaling = startSignaling(); await waitFor(control + '/healthz')
    // Reopening reauthorizes approved keys and reconciles the expired remote session.
    await a.reload(); await unlock(a)
    await b.reload(); await unlock(b); await connected()
    await a.getByLabel('Message', { exact: true }).fill('Same conversation after room restart')
    await button(a, 'Send message').click()
    await b.getByText('Same conversation after room restart', { exact: true }).waitFor()
    await b.getByText(text, { exact: true }).waitFor()
    assert.equal(await b.getByText(text, { exact: true }).count(), 1)
  })
  await check('Completing the actual booking preserves customer/provider follow-up messages', async () => {
    const response = await fetch(api + `/api/v1/bookings/${bookingId}/complete/`, { method: 'POST',
      headers: { Authorization: 'Bearer ' + accounts.customer.access, Origin: base, 'Content-Type': 'application/json' }, body: '{}' })
    assert.equal(response.status, 200)
    await a.reload(); await unlock(a); await connected()
    await a.getByLabel('Message', { exact: true }).fill('Follow-up after completed work')
    await button(a, 'Send message').click()
    await b.getByText('Follow-up after completed work', { exact: true }).waitFor()
  })
  await check('Unaffiliated account cannot obtain a grant or read another booking history', async () => {
    const response = await fetch(api + `/api/v1/chat/bookings/${bookingId}/authorize/`, { method: 'POST',
      headers: { Authorization: 'Bearer ' + accounts.outsider.access, Origin: base, 'Content-Type': 'application/json' }, body: '{}' })
    assert.equal(response.status, 404)
  })
  await check('Mobile chat retains the existing layout without horizontal overflow', async () => {
    await a.setViewportSize({ width: 390, height: 844 })
    await button(a, 'Back to chats').click()
    await a.screenshot({ path: output + '/mobile-inbox.png', fullPage: true })
    await a.locator('.msg-conversation').first().click()
    assert.equal(await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    await a.screenshot({ path: output + '/mobile-chat.png', fullPage: true })
    await b.screenshot({ path: output + '/desktop-chat.png', fullPage: true })
    await a.setViewportSize({ width: 1440, height: 1000 })
    await a.screenshot({ path: output + '/desktop-customer-chat.png', fullPage: true })
  })
  await check('Lock and wrong-passphrase recovery do not replace keys or keep the session connected', async () => {
    await a.setViewportSize({ width: 1440, height: 1000 })
    await button(a, 'Lock messages').click()
    await a.getByLabel('Chat passphrase', { exact: true }).fill('incorrect synthetic passphrase')
    await button(a, 'Unlock messages').click()
    await a.getByRole('alert').filter({ hasText: 'Unable to unlock' }).waitFor()
    await unlock(a)
    await a.getByText(text, { exact: true }).waitFor()
  })
  assert.deepEqual(errors, [])
  await writeFile(output + '/results.json', JSON.stringify({ checks, errors, production: false, hostedAuthority: remote, backend, muvlkSource: source, database: 'isolated SQLite', transport: remote ? 'real SDK/WebRTC/hosted signaling' : 'real SDK/WebRTC/local signaling', syntheticMedia: true }, null, 2))
  console.log(`Completed ${checks.length} real ${remote ? 'hosted' : 'local'} integration scenarios. Report: ${output}/results.json`)
} catch (error) {
  await writeFile(output + '/failure.txt', String(error.stack) + '\n' + logs)
  if (browser) for (const [i, context] of browser.contexts().entries()) for (const page of context.pages()) {
    await page.screenshot({ path: output + `/failure-${i}.png`, fullPage: true }).catch(() => {})
    console.error((await page.locator('body').innerText().catch(() => '')).slice(-4000))
  }
  throw error
} finally {
  await browser?.close()
  await Promise.all(children.filter(child => child.exitCode === null && child.signalCode === null).map(child => new Promise(resolve => {
    const deadline = setTimeout(resolve, 5000)
    child.once('exit', () => { clearTimeout(deadline); resolve() })
    child.kill()
  })))
  if (remote && seeded) {
    const cleanup = { revoked: 0, reconciled: false, errors: [] }
    try {
      const scan = start(python, ['-c', 'import sqlite3,json,sys; c=sqlite3.connect(sys.argv[1]); print(json.dumps([r[0] for r in c.execute("select id from chat_session")]))', output + '/test.sqlite3'])
      let ids = ''
      scan.stdout.on('data', data => { ids += data.toString() })
      assert.equal(await new Promise(resolve => scan.once('exit', resolve)), 0)
      const sessionIds = JSON.parse(ids)
      if (!sessionIds.length && testBookingId) {
        // A failed enrollment rolls back DB rows. Recover its initial remote room
        // using the same idempotency key before revoking this synthetic session.
        const key = createHash('sha256').update(`gharwork:${appId}:${testBookingId}:initial`).digest('hex')
        const session = await hostedControl(hosted, '/sessions', 'POST', { ttlSeconds: 86400, maxParticipants: 2 }, key)
        assert.equal(session.appId, appId)
        sessionIds.push(session.sessionId)
        cleanup.reconciled = true
      }
      for (const id of sessionIds) {
        assert.match(id, /^[A-Za-z0-9_-]{43}$/)
        try { await hostedControl(hosted, '/sessions/' + id, 'DELETE'); cleanup.revoked++ }
        catch (error) { if (error.status !== 404) cleanup.errors.push(error.message) }
      }
    } catch (error) { cleanup.errors.push(error.message) }
    await writeFile(output + '/cleanup.json', JSON.stringify(cleanup, null, 2))
    if (cleanup.errors.length) { console.error('Temporary hosted session cleanup failed. See cleanup.json.'); process.exitCode = 1 }
    else console.log(`Revoked ${cleanup.revoked} temporary hosted sessions.`)
  }
}
