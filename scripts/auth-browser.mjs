import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const { chromium } = await import(pathToFileURL(resolve(process.env.QA_PLAYWRIGHT_MODULE || 'node_modules/playwright-core/index.mjs')))
const output = resolve('artifacts/auth/run-' + Date.now())
await mkdir(output, { recursive: true })
const base = 'http://127.0.0.1:5186', api = 'http://127.0.0.1:5187'
const env = { ...process.env, CHAT_TEST_DATABASE: output + '/test.sqlite3', CHAT_TEST_ORIGIN: base, VITE_API_BASE_URL: api, VITE_CHAT_MODE: 'preview', VITE_API_CONTRACT: 'develop', VITE_CUSTOMER_SELF_PROFILE_PATH: '', VITE_WORKER_SELF_PROFILE_PATH: '', PYTHONUNBUFFERED: '1' }
const children = [], results = [], errors = []
let browser, logs = ''
function start(command, args) {
  const child = spawn(command, args, { cwd: process.cwd(), env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
  child.stdout.on('data', data => { logs = (logs + data).slice(-12000) })
  child.stderr.on('data', data => { logs = (logs + data).slice(-12000) })
  children.push(child)
  return child
}
async function waitFor(url) {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(url)).ok) return } catch {}
    await new Promise(r => setTimeout(r, 200))
  }
  throw new Error('Server unavailable: ' + url + '\n' + logs)
}
const button = (page, name) => page.getByRole('button', { name, exact: true })
const check = async (name, run) => { await run(); results.push({ name, passed: true }); console.log('PASS ' + name) }
async function client(token = 'existing-customer', route = '/') {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
  await context.addInitScript(token => {
    localStorage.setItem('lang', 'en')
    window.syntheticCredential = token
  }, token)
  await context.route('**/*', route => [base, api].includes(new URL(route.request().url()).origin) ? route.continue() : route.abort())
  await context.route('https://accounts.google.com/**', route => route.fulfill({ contentType: 'text/javascript', body: `window.google={accounts:{id:{initialize(c){window.syntheticSignIn=c.callback},renderButton(el){const b=document.createElement('button');b.textContent='Continue with Google';b.onclick=()=>window.syntheticSignIn({credential:window.syntheticCredential});el.append(b)}}}}` }))
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(base + route, { waitUntil: 'domcontentloaded' })
  return page
}
async function home(page, worker = false) {
  await page.getByRole('heading', { name: worker ? /Good\s+to\s+see\s+you,\s+Synthetic/ : 'Welcome back, Synthetic.' }).waitFor()
  assert.equal(new URL(page.url()).pathname, '/home')
  assert.equal(await page.getByLabel('Profile ID', { exact: true }).count(), 0)
}
async function readOwn(page, path) {
  return page.evaluate(async ({ api, path }) => {
    const response = await fetch(api + '/api/v1' + path, { headers: { Authorization: 'Bearer ' + localStorage.getItem('gw_access') } })
    if (!response.ok) throw new Error('Account lookup failed: ' + response.status)
    return (await response.json()).data
  }, { api, path })
}
const account = page => readOwn(page, '/auth/me/')
async function ownProfile(page) {
  const me = await account(page)
  const worker = me.role_key === 'WORKER'
  return readOwn(page, '/profiles/' + (worker ? 'workers/' + me.worker_profile_id : 'customers/' + me.customer_profile_id) + '/')
}
async function choose(page, worker) {
  assert.ok(await button(page, 'Continue with phone').isDisabled())
  assert.ok(await button(page, 'Continue with Google').isDisabled())
  await page.locator('label.gw-role').filter({ has: page.locator('input[value="' + (worker ? 'WORKER' : 'CUSTOMER') + '"]') }).click()
}
async function google(page, worker = false) {
  await choose(page, worker)
  await button(page, 'Continue with Google').click()
}
async function details(page, worker, cnic = '35202-2222222-2') {
  await page.getByLabel('First name').fill('Synthetic')
  await page.getByLabel('Last name').fill('Signup')
  if (worker) {
    await page.getByLabel('CNIC number').fill(cnic)
    await button(page, 'Continue').click()
    await page.getByRole('checkbox', { name: 'Plumbing', exact: true }).check()
    await button(page, 'Continue').click()
  }
  await page.getByLabel('Area / street address').fill('Gulberg')
  await page.getByLabel('City', { exact: false }).fill('Lahore')
  if (worker) await button(page, 'Continue').click()
  await button(page, worker ? 'Save worker profile' : 'Save profile').click()
  await home(page, worker)
  const saved = await ownProfile(page)
  assert.equal(saved.city, 'Lahore'); assert.equal(saved.address_line, 'Gulberg')
  if (worker) { assert.equal(saved.is_verified_worker, false); assert.equal(saved.categories.length, 1) }
  return saved
}
async function phone(page, number, invalid = false) {
  await choose(page, number.endsWith('68') || number.endsWith('70'))
  await button(page, 'Continue with phone').click()
  await page.getByRole('textbox', { name: 'Phone number *', exact: true }).fill(number)
  assert.equal(await page.getByLabel('Phone number').inputValue(), '+92' + number.slice(1))
  const requested = page.waitForResponse(r => r.url().endsWith('/auth/phone/request-otp/') && r.request().method() === 'POST')
  await button(page, 'Send verification code').click()
  const { data } = await (await requested).json()
  assert.match(data.dev_otp, /^\d{6}$/)
  if (invalid) {
    await page.getByLabel('Six-digit code').fill(data.dev_otp === '000000' ? '111111' : '000000')
    await button(page, 'Verify and continue').click()
    await page.getByText('Invalid OTP.', { exact: true }).waitFor()
  }
  await page.getByLabel('Six-digit code').fill(data.dev_otp)
  await button(page, 'Verify and continue').click()
}

try {
  start(resolve('artifacts/muvlk/venv/Scripts/python.exe'), ['scripts/auth-test-server.py'])
  const args = ['node_modules/vite/bin/vite.js']
  const built = start(process.execPath, [...args, 'build', '--outDir', output + '/site'])
  if (await new Promise(resolve => built.on('exit', resolve)) !== 0) throw new Error('Build failed')
  start(process.execPath, [...args, 'preview', '--outDir', output + '/site', '--host', '127.0.0.1', '--port', '5186', '--strictPort'])
  await Promise.all([waitFor(api + '/'), waitFor(base + '/')])
  browser = await chromium.launch({ executablePath: process.env.QA_BROWSER_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
  for (const worker of [false, true]) {
    const role = worker ? 'worker' : 'customer'
    await check(`Returning ${role}: Google login fetches its profile and keeps the Jobs link`, async () => {
      const page = await client('existing-' + role, '/jobs')
      await google(page, worker)
      await page.getByRole('navigation', { name: 'Main navigation' }).waitFor()
      assert.equal(new URL(page.url()).pathname, '/jobs')
      assert.equal((await account(page)).onboarding_step, 'ready')
      await page.goto(base + '/account'); await button(page, 'Edit profile').waitFor()
      await page.reload(); await button(page, 'Edit profile').waitFor()
      assert.equal(new URL(page.url()).pathname, '/account')
      await page.screenshot({ path: output + '/' + role + '-account.png', fullPage: true })
      await page.context().close()
    })
    await check(`Returning ${role}: phone OTP login uses the existing identity and opens Home`, async () => {
      const page = await client()
      await phone(page, worker ? '03001234568' : '03001234567', true)
      await home(page, worker); assert.equal((await account(page)).onboarding_step, 'ready')
      await page.context().close()
    })
    await check(`New Google ${role}: role choice, incomplete-signup reload, details persistence, returning login`, async () => {
      const page = await client('new-' + role, '/messages')
      await google(page, worker)
      await page.getByLabel('First name').waitFor()
      assert.equal((await account(page)).onboarding_step, 'complete_profile')
      await page.reload()
      const saved = await details(page, worker)
      const id = (await account(page)).id
      await page.goto(base + '/settings')
      await button(page, 'Sign out').click()
      await page.evaluate(() => { for (const key of Object.keys(localStorage)) if (key.startsWith('gw_profile_')) localStorage.removeItem(key) })
      await google(page, worker); await home(page, worker)
      assert.equal((await account(page)).id, id)
      const again = await ownProfile(page)
      assert.equal(again.id, saved.id); assert.equal(again.city, 'Lahore')
      await page.context().close()
    })
  }
  for (const worker of [false, true]) {
    await check(`New phone ${worker ? 'worker' : 'customer'} signup requires role and details and reloads Home`, async () => {
      const page = await client()
      await phone(page, worker ? '03001234570' : '03001234569'); await details(page, worker, '35202-3333333-2')
      await page.reload(); await home(page, worker)
      await page.context().close()
    })
  }
  await check('Server failure after fresh login preserves tokens and retries the booking link', async () => {
    const page = await client('existing-customer', '/bookings')
    await page.route('**/api/v1/profiles/customers/*/', route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'Synthetic profile outage', data: null }) }))
    await google(page)
    await page.getByRole('heading', { name: 'Reconnect to your account' }).waitFor()
    assert.equal(await page.getByRole('alert').count(), 0)
    assert.equal(await page.getByText('Synthetic profile outage').count(), 0)
    assert.ok(await page.evaluate(() => localStorage.getItem('gw_refresh')))
    assert.equal(await button(page, 'Save profile').count(), 0)
    await page.unroute('**/api/v1/profiles/customers/*/')
    await button(page, 'Try again').click()
    await page.getByRole('navigation', { name: 'Main navigation' }).waitFor()
    assert.equal(new URL(page.url()).pathname, '/bookings')
    await page.context().close()
  })
  await check('Stale local profile ID cannot redirect to another account', async () => {
    const page = await client()
    await google(page); await home(page)
    const { id } = await account(page)
    await page.evaluate(id => localStorage.setItem(`gw_profile_${id}_CUSTOMER`, '999999'), id)
    await page.reload(); await home(page)
    const profile = await ownProfile(page)
    assert.equal(profile.user, id); assert.notEqual(profile.id, 999999)
    await page.context().close()
  })
  await check('No uncaught browser errors', async () => assert.deepEqual(errors, []))
} catch (error) {
  results.push({ name: 'Run completed', passed: false, error: error.stack })
  console.error(error.stack)
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  for (const child of children) child.kill()
  await writeFile(output + '/results.json', JSON.stringify({ testedAt: new Date().toISOString(), realDjangoDatabaseAndJwt: true, syntheticGoogleVerifierAndSms: true, results }, null, 2))
  console.log('Report: ' + output + '/results.json')
}
