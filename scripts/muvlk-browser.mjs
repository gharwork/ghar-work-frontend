import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { randomBytes, createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const source = resolve(process.env.MUVLK_SOURCE || 'artifacts/muvlk/source')
const python = resolve(process.env.CHAT_TEST_PYTHON || 'artifacts/muvlk/venv/Scripts/python.exe')
const { chromium } = await import(pathToFileURL(resolve(process.env.QA_PLAYWRIGHT_MODULE || 'D:/Chatting Website/node_modules/playwright/index.mjs')))
const output = resolve('artifacts/muvlk/run-' + Date.now())
await mkdir(output, { recursive: true })
// MUVLK_REMOTE=1 targets the registered production authority using the server-side values in .env.
const remote = process.env.MUVLK_REMOTE === '1'
const dotenv = remote ? Object.fromEntries((await readFile('.env', 'utf8')).split(/\r?\n/).map(line => line.match(/^(MUVLK_\w+)=(.*)$/)).filter(Boolean).map(match => [match[1], match[2].trim()])) : {}
const secret = remote ? dotenv.MUVLK_APPLICATION_SECRET : randomBytes(32).toString('base64url')
const appId = remote ? dotenv.MUVLK_APP_ID : 'gharwork-local'
const base = remote ? 'http://localhost:5173' : 'http://127.0.0.1:5188', api = 'http://127.0.0.1:5189'
const control = remote ? 'https://muvlk.onrender.com' : 'http://127.0.0.1:5190'
assert.ok(secret && appId, 'MUVLK_APP_ID and MUVLK_APPLICATION_SECRET are required in .env')
const env = { ...process.env, PYTHONUNBUFFERED: '1', CHAT_TEST_DATABASE: output + '/test.sqlite3',
  MUVLK_APPLICATION_SECRET: secret, MUVLK_APP_ID: appId, CHAT_TEST_ORIGIN: base, MUVLK_CONTROL_URL: control, MUVLK_SIGNALING_URL: control.replace(/^http/, 'ws') + '/v1',
  DJANGO_SETTINGS_MODULE: 'config.chat_test_settings', VITE_API_BASE_URL: api, VITE_CHAT_MODE: 'muvlk' }
const children = [], checks = [], errors = []
let browser, logs = ''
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

try {
  const seed = start(python, ['scripts/seed-muvlk-test.py', output + '/sessions.json'])
  assert.equal(await new Promise(r => seed.on('exit', r)), 0, logs)
  const { accounts, bookingId } = JSON.parse(await readFile(output + '/sessions.json', 'utf8'))
  if (!remote) start(process.execPath, [source + '/services/signaling-server/server.js'], {
    NODE_PATH: resolve(process.env.MUVLK_NODE_MODULES || 'D:/Chatting Website/services/signaling-server/node_modules'),
    NODE_ENV: 'development', TRUST_PROXY: '0', PORT: '5190', SIGNALING_HOST: '127.0.0.1',
    MUVLK_INTEGRATION_ENABLED: '1', MUVLK_INTEGRATION_APPLICATIONS: JSON.stringify([{ appId, secretHash: createHash('sha256').update(secret).digest('hex'), origins: [base], maxParticipants: 2 }]),
    ALLOWED_ORIGINS: base, SELF_PING_URL: '', RENDER_EXTERNAL_URL: '', MAX_JOINS_PER_IP_PER_MINUTE: '200',
  }, source)
  start(python, ['manage.py', 'runserver', '127.0.0.1:5189', '--noreload', '--settings=config.chat_test_settings'], {}, resolve('integration/backend'))
  start(process.execPath, ['node_modules/vite/bin/vite.js', '--host', new URL(base).hostname, '--port', new URL(base).port, '--strictPort'])
  await Promise.all([waitFor(api + '/'), waitFor(base + '/')])
  browser = await chromium.launch({ executablePath: process.env.QA_BROWSER_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true,
    args: ['--disable-gpu', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] })
  async function pageFor(account) {
    const context = await browser.newContext({ permissions: ['camera', 'microphone'], viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
    await context.addInitScript(({ account, base }) => {
      if (location.origin !== base) return
      if (!sessionStorage.getItem('synthetic-installed')) {
        localStorage.setItem('gw_access', account.access); localStorage.setItem('gw_refresh', account.refresh)
        localStorage.setItem(`gw_profile_${account.id}_${account.role}`, String(account.profile))
        sessionStorage.setItem('synthetic-installed', '1')
      }
    }, { account, base })
    const page = await context.newPage()
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => { if (m.text().startsWith('GharWork chat diagnostic:')) console.log(m.text()) })
    await page.goto(base + '/#messages')
    await page.getByLabel('Chat passphrase', { exact: true }).waitFor({ timeout: 20000 })
    return page
  }
  const a = await pageFor(accounts.customer), b = await pageFor(accounts.worker)
  const password = 'Synthetic local vault passphrase 2026'
  async function unlock(page, create = false) {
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
  await check('Unaffiliated account cannot obtain a grant or read another booking history', async () => {
    const response = await fetch(api + `/api/v1/chat/bookings/${bookingId}/authorize/`, { method: 'POST',
      headers: { Authorization: 'Bearer ' + accounts.outsider.access, Origin: base, 'Content-Type': 'application/json' }, body: '{}' })
    assert.equal(response.status, 404)
  })
  await check('Mobile chat retains the existing layout without horizontal overflow', async () => {
    await a.setViewportSize({ width: 390, height: 844 })
    await a.locator('.msg-conversation').first().click()
    assert.equal(await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    await a.screenshot({ path: output + '/mobile-chat.png', fullPage: true })
    await b.screenshot({ path: output + '/desktop-chat.png', fullPage: true })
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
  await writeFile(output + '/results.json', JSON.stringify({ checks, errors, production: false, database: 'isolated SQLite', transport: remote ? 'real SDK/WebRTC/registered remote authority' : 'real SDK/WebRTC/local signaling', syntheticMedia: true }, null, 2))
  console.log(`Completed ${checks.length} real local integration scenarios. Report: ${output}/results.json`)
} catch (error) {
  await writeFile(output + '/failure.txt', String(error.stack) + '\n' + logs)
  if (browser) for (const [i, context] of browser.contexts().entries()) for (const page of context.pages()) {
    await page.screenshot({ path: output + `/failure-${i}.png`, fullPage: true }).catch(() => {})
    console.error((await page.locator('body').innerText().catch(() => '')).slice(-4000))
  }
  throw error
} finally {
  await browser?.close()
  for (const child of children) if (child.exitCode === null) child.kill()
}
