import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { locateDevice, locationErrors, profileAddressErrors } from '../src/location.js'
import { adminRoute, isAdminRoute, workspaceLocation, workspaceRoute } from '../src/routes.js'
import { workerPayload, workerValues, validateWorker } from '../src/workerProfile.js'

const original = await readFile(new URL('../src/api.js', import.meta.url), 'utf8')
let sequence = 0
const account = { id: 7, role_key: 'CUSTOMER', customer_profile_id: 3 }
const profile = { id: 3, user: 7, address_line: 'Model Town', city: 'Lahore' }
const ok = (data, extra = {}) => new Response(JSON.stringify({ success: true, message: '', data, ...extra }), { headers: { 'Content-Type': 'application/json' } })
const fail = (status, data = null) => new Response(JSON.stringify({ success: false, message: 'Fixture failure', data }), { status, headers: { 'Content-Type': 'application/json' } })
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

test('Clean workspace and admin routes accept existing hash links', () => {
  const url = path => new URL(path, 'https://fixture.invalid')
  assert.equal(workspaceRoute(url('/jobs/42?from=alert#workspace-content')), 'jobs/42')
  assert.equal(workspaceRoute(url('/#jobs/42')), 'jobs/42')
  assert.equal(workspaceRoute(url('/worker/42/')), 'worker/42')
  assert.equal(isAdminRoute(url('/admin/settings')), true)
  assert.equal(isAdminRoute(url('/administrator')), false)
  assert.equal(adminRoute(url('/admin/settings')), 'settings')
  assert.equal(adminRoute(url('/admin#settings')), 'settings')
})

test('Direct chat history keeps each selection behind the same public URL', () => {
  const messages = new URL('https://fixture.invalid/messages')
  const first = workspaceLocation('messages/t3')
  const second = workspaceLocation('messages/t4')

  assert.equal(first.pathname, '/messages')
  assert.equal(second.pathname, first.pathname)
  assert.equal(workspaceRoute(messages, { gwDirectThread: first.thread }), 'messages/t3')
  assert.equal(workspaceRoute(messages, { gwDirectThread: second.thread }), 'messages/t4')
  assert.equal(workspaceRoute(messages, { gwDirectThread: '../../home' }), 'messages')
  assert.equal(workspaceRoute(new URL('t3', `${messages}/`)), 'messages/t3')
  assert.deepEqual(workspaceLocation('messages/3'), { pathname: '/messages/3', thread: null })
})

test('Job and profile forms accept a typed address or a complete map pin', () => {
  assert.deepEqual(locationErrors({ formatted_address: 'DHA, Lahore' }, true), {})
  assert.deepEqual(locationErrors({ latitude: 0, longitude: 0 }, true), {})
  assert.deepEqual(profileAddressErrors({ latitude: 31.5, longitude: 74.3 }), {})
  assert.ok(locationErrors({}, true).formatted_address)
  assert.ok(locationErrors({ formatted_address: 'DHA, Lahore', latitude: 31.5 }, true).latitude)
})

test('Device location retries an unavailable fix and respects a permission denial', async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  const options = []
  const position = { coords: { latitude: 31.5, longitude: 74.3 } }
  let code = 2
  const geolocation = {
    getCurrentPosition(success, failure, option) {
      options.push(option)
      if (code === 1 || options.length === 1) failure({ code })
      else success(position)
    },
  }
  try {
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { geolocation } })
    assert.equal(await locateDevice(), position)
    assert.equal(options.length, 2)
    assert.equal(options[1].enableHighAccuracy, true)
    code = 1
    await assert.rejects(locateDevice(), { code: 1 })
    assert.equal(options.length, 3)
  } finally {
    if (original) Object.defineProperty(globalThis, 'navigator', original)
    else delete globalThis.navigator
  }
})

async function setup(handler, { documented = false, production = false, locks, storage = new Map(), reset = true } = {}) {
  if (reset) {
    globalThis.window = new EventTarget()
    Object.defineProperty(globalThis, 'navigator', { value: { locks }, configurable: true })
    globalThis.localStorage = { getItem: (key) => storage.get(key) || null, setItem: (key, value) => storage.set(key, String(value)), removeItem: (key) => storage.delete(key) }
  }
  const calls = []
  globalThis.fetch = async (url, options) => {
    const request = new Request(url, options)
    const contentType = request.headers.get('content-type')
    let body = null
    if (request.body) {
      body = contentType?.startsWith('application/x-www-form-urlencoded')
        ? Object.fromEntries(new URLSearchParams(options.body))
        : JSON.parse(options.body)
    }
    const call = { path: new URL(url).pathname, query: new URL(url).searchParams, method: options.method, body, contentType, headers: options.headers, signal: options.signal }
    calls.push(call)
    return handler(call, calls)
  }
  const config = `const BASE_URL = 'https://fixture.invalid'; const DOCUMENTED_API = ${documented}; const API_PATHS = ${JSON.stringify({ roles: documented ? '/roles/roles/' : '/roles/', categories: documented ? '/categories/service-categories/' : '/categories/', phone: documented ? '/phone/' : '/auth/phone/', customers: documented ? '/profiles/customer/' : '/profiles/customers/', workers: documented ? '/profiles/worker/' : '/profiles/workers/' })}; const SELF_PROFILE_PATHS = ${JSON.stringify(documented ? { CUSTOMER: '/profiles/customer/', WORKER: '/profiles/worker/' } : {})};`
  const source = original.replace(/^import .* from '\.\/config\.js'$/m, config)
  const api = await import(`data:text/javascript;base64,${Buffer.from(`const PRODUCTION_API = ${production};\n` + source + `\nvoid ${++sequence}`).toString('base64')}`)
  return { api, calls, storage }
}

test('Google exchanges the ID token and stores both session tokens', async () => {
  const { api, calls } = await setup(() => ok({ user: account, tokens: { access: 'a', refresh: 'r' } }))
  await api.googleSignIn('google-fixture', 'CUSTOMER')
  assert.equal(calls[0].path, '/api/v1/auth/google/')
  assert.deepEqual(calls[0].body, { id_token: 'google-fixture', role_key: 'CUSTOMER' })
  assert.equal(api.getAccess(), 'a'); assert.equal(api.getRefresh(), 'r')
})

test('Malformed login response cannot replace the current session', async () => {
  const { api } = await setup(() => ok({ tokens: { access: 'bad', refresh: 'bad' } }))
  api.setTokens({ access: 'a', refresh: 'r' })
  await assert.rejects(api.googleSignIn('fixture'), { status: 502 })
  assert.equal(api.getAccess(), 'a')
})

for (const documented of [false, true]) {
  test(`Phone sign-in uses the explicitly selected ${documented ? 'documented' : 'develop'} contract`, async () => {
    const { api, calls } = await setup((call) => call.path.includes('verify-otp') ? ok({ user: account, tokens: { access: 'a', refresh: 'r' } }) : ok({ expires_in: 300 }, { message: 'OTP 123456' }), { documented })
    assert.deepEqual(await api.requestPhone('03001234567'), { expires_in: 300 })
    await api.verifyPhone('03001234567', '123456', 'WORKER')
    assert.equal(calls[0].body.phone, '+923001234567')
    assert.match(calls[0].contentType, /^application\/x-www-form-urlencoded\b/)
    assert.equal(calls[0].headers.Authorization, undefined)
    assert.deepEqual(calls[1].body, { phone: '+923001234567', code: '123456', role_key: 'WORKER' })
    assert.equal(calls[1].contentType, 'application/json')
    assert.equal(calls[0].path, `/api/v1/${documented ? 'phone' : 'auth/phone'}/request-otp/`)
    assert.equal(calls[1].headers.Authorization, undefined)
  })
  test(`Category writes use one schema under ${documented ? 'documented' : 'develop'}`, async () => {
    const { api, calls } = await setup(() => ok({ ...profile, categories: [] }), { documented })
    api.setTokens({ access: 'a', refresh: 'r' })
    await api.saveProfile('WORKER', { category_ids: [1, 2] }, 3)
    assert.deepEqual(calls[0].body, documented ? { category_ids: [1, 2] } : { categories: [1, 2] })
    assert.equal(calls.length, 1)
  })
}

test('Phone linking keeps current tokens and always sends authenticated purpose', async () => {
  const { api, calls } = await setup(() => ok(account), { documented: true })
  api.setTokens({ access: 'a', refresh: 'r' })
  await api.requestPhone('03001234567', true); await api.linkPhone('03001234567', '123456')
  assert.equal(calls[0].path, '/api/v1/auth/phone/request-otp/')
  assert.deepEqual(calls[0].body, { phone: '+923001234567', purpose: 'phone_link' })
  assert.equal(calls[0].headers.Authorization, 'Bearer a')
  assert.equal(calls[1].body.purpose, 'phone_link')
  assert.equal(calls[1].body.phone, '+923001234567')
  assert.equal(calls[1].headers.Authorization, 'Bearer a')
  assert.equal(api.getRefresh(), 'r')
})

test('Public catalogues load every page with page_size 100', async () => {
  const { api, calls } = await setup((call) => ok([{ id: Number(call.query.get('page')) }], { pagination: { next: call.query.get('page') === '1' ? 'next' : null } }))
  assert.deepEqual(await api.listCategories(), [{ id: 1 }, { id: 2 }])
  assert.equal(calls[0].path, '/api/v1/categories/')
  assert.equal(calls[0].query.get('page_size'), '100')
})

test('Saved profiles restore from account profile references', async () => {
  const { api, calls } = await setup((call) => ok(call.path.endsWith('/me/') ? account : profile))
  api.setTokens({ access: 'a', refresh: 'r' }); await api.getMe()
  assert.deepEqual(await api.getProfile('CUSTOMER'), profile)
  assert.equal(calls[1].path, '/api/v1/profiles/customers/3/')
})

test('Documented self-profile route works without an account profile ID', async () => {
  const { api, calls } = await setup((call) => ok(call.path.endsWith('/me/') ? { id: 7, role_key: 'CUSTOMER' } : profile), { documented: true })
  api.setTokens({ access: 'a', refresh: 'r' }); await api.getMe(); await api.getProfile('CUSTOMER')
  assert.equal(calls[1].path, '/api/v1/profiles/customer/')
})

for (const role of ['CUSTOMER', 'WORKER']) {
  test(`Production restores, creates and edits the signed-in ${role} at its deployed profile URL`, async () => {
    const base = '/api/v1/profiles/' + role.toLowerCase() + '/'
    let exists = false
    const { api, calls } = await setup(call => {
      if (call.path.endsWith('/auth/me/')) return ok({ id: 7, role_key: role })
      assert.equal(call.headers.Authorization, 'Bearer a')
      if (call.method === 'POST') exists = true
      return exists ? ok(profile) : new Response(JSON.stringify({ success: false, data: null, message: 'Customer Profile does not exist.'.replace('Customer', role) }), { status: 404 })
    }, { production: true })
    api.setTokens({ access: 'a', refresh: 'r' })
    await api.getMe()
    await assert.rejects(api.getProfile(role), api.isMissingProfile)
    await api.saveProfile(role, {})
    await api.getProfile(role)
    await api.saveProfile(role, { city: 'Lahore' }, 3)
    assert.deepEqual(calls.slice(1).map(call => [call.method, call.path]), [
      ['GET', base], ['POST', base], ['GET', base], ['PATCH', base + '3/'],
    ])
  })
}

test('Production uses the published category catalogue and accepts the newer route after rollout', async () => {
  let upgraded = false
  const { api, calls } = await setup(call => upgraded && call.path.includes('service-categories')
    ? new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/html' } })
    : ok([{ id: 2 }]), { production: true })
  assert.deepEqual(await api.listCategories(), [{ id: 2 }])
  upgraded = true
  assert.deepEqual(await api.listCategories(), [{ id: 2 }])
  assert.deepEqual(calls.map(call => call.path), ['/api/v1/categories/service-categories/', '/api/v1/categories/service-categories/', '/api/v1/categories/'])
})

test('Production does not treat an absent route or another owner as a missing profile', async () => {
  for (const response of [() => new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/html' } }), () => fail(404), () => ok({ ...profile, user: 8 })]) {
    const { api } = await setup(call => call.path.endsWith('/me/') ? ok({ id: 7, role_key: 'CUSTOMER' }) : response(), { production: true })
    api.setTokens({ access: 'a', refresh: 'r' }); await api.getMe()
    await assert.rejects(api.getProfile('CUSTOMER'), error => !api.isMissingProfile(error))
  }
})

for (const role of ['CUSTOMER', 'WORKER']) {
  const reference = role === 'CUSTOMER' ? 'customer_profile_id' : 'worker_profile_id'
  test(`${role} uses the server ID even when local cache has another profile`, async () => {
    const { api, calls } = await setup(call => ok(call.path.endsWith('/me/') ? { id: 7, role_key: role, [reference]: 3 } : profile), { storage: new Map([[`gw_profile_7_${role}`, '999']]) })
    api.setTokens({ access: 'a', refresh: 'r' }); await api.getMe()
    assert.deepEqual(await api.getProfile(role), profile)
    assert.equal(calls.length, 2); assert.ok(calls[1].path.endsWith('/3/'))
  })
  test(`${role} server-confirmed absence opens onboarding without trusting stale cache`, async () => {
    const { api, calls } = await setup(() => ok({ id: 7, role_key: role, [reference]: null }), { storage: new Map([[`gw_profile_7_${role}`, '999']]) })
    api.setTokens({ access: 'a', refresh: 'r' }); await api.getMe()
    await assert.rejects(api.getProfile(role), error => api.isMissingProfile(error))
    assert.equal(calls.length, 1)
  })
}

test('An older account contract fails safely without manual IDs or duplicate creation', async () => {
  const { api, calls } = await setup(() => ok({ id: 7, role_key: 'CUSTOMER' }))
  api.setTokens({ access: 'a', refresh: 'r' }); await api.getMe()
  await assert.rejects(api.getProfile('CUSTOMER'), error => error.code === 'profile_contract_unavailable' && !api.isMissingProfile(error))
  assert.equal(calls.length, 1)
})

for (const response of [() => fail(404), () => fail(503), () => ok({ ...profile, user: 8 }), () => ok({ ...profile, id: 99 })]) {
  test('A failed or inconsistent profile read cannot be treated as a new signup', async () => {
    const { api } = await setup(call => call.path.endsWith('/me/') ? ok(account) : response())
    api.setTokens({ access: 'a', refresh: 'r' }); await api.getMe()
    await assert.rejects(api.getProfile('CUSTOMER'), error => !api.isMissingProfile(error))
    assert.equal(api.getRefresh(), 'r')
  })
}

test('An own-profile read cannot use a different role', async () => {
  const { api, calls } = await setup(() => ok(account))
  api.setTokens({ access: 'a', refresh: 'r' }); await api.getMe()
  await assert.rejects(api.getProfile('WORKER'), { status: 403 })
  assert.equal(calls.length, 1)
})

test('Public worker reads never send bearer tokens or expire a signed-in session', async () => {
  const { api, calls } = await setup(() => ok({ id: 11, user: 8 }))
  api.setTokens({ access: 'a', refresh: 'r' }); await api.getPublicWorker(11)
  assert.equal(calls[0].headers.Authorization, undefined); assert.equal(api.getRefresh(), 'r')
})

test('Concurrent 401s rotate once and retry once with new access', async () => {
  const { api, calls } = await setup(async (call) => {
    if (call.path.includes('/refresh/')) { await pause(15); return ok({ access: 'new-a', refresh: 'new-r' }) }
    return call.headers.Authorization === 'Bearer new-a' ? ok(account) : fail(401)
  })
  api.setTokens({ access: 'a', refresh: 'r' })
  await Promise.all([api.request('/one/', { auth: true }), api.request('/two/', { auth: true }), api.request('/three/', { auth: true })])
  assert.equal(calls.filter((call) => call.path.includes('/refresh/')).length, 1)
  assert.equal(calls.length, 7); assert.equal(api.getRefresh(), 'new-r')
})

test('Late old-token 401 reuses the completed refresh', async () => {
  const { api, calls } = await setup(async (call) => {
    if (call.path.includes('/refresh/')) return ok({ access: 'new-a', refresh: 'new-r' })
    if (call.headers.Authorization === 'Bearer new-a') return ok(account)
    if (call.path.includes('/slow/')) await pause(20)
    return fail(401)
  })
  api.setTokens({ access: 'a', refresh: 'r' })
  await Promise.all([api.request('/fast/', { auth: true }), api.request('/slow/', { auth: true })])
  assert.equal(calls.filter((call) => call.path.includes('/refresh/')).length, 1)
})

test('Refresh 401 clears tokens and dispatches sign-in recovery', async () => {
  const { api } = await setup(() => fail(401)); let expired = 0
  window.addEventListener('gw:session-expired', () => expired++)
  api.setTokens({ access: 'a', refresh: 'r' })
  await assert.rejects(api.getMe(), { status: 401 })
  assert.equal(api.hasTokens(), false); assert.equal(expired, 1)
})

test('Network/server failures preserve session tokens', async () => {
  const { api } = await setup(() => fail(503))
  api.setTokens({ access: 'a', refresh: 'r' }); await assert.rejects(api.getMe(), { status: 503 })
  assert.equal(api.getRefresh(), 'r')
})

test('Non-JSON account 401 still refreshes; malformed 500 stays an error', async () => {
  const { api } = await setup((call) => call.path.includes('/refresh/') ? ok({ access: 'new', refresh: 'new-r' }) : call.headers.Authorization === 'Bearer new' ? ok(account) : new Response('<html>private trace</html>', { status: 401, headers: { 'Content-Type': 'text/html' } }))
  api.setTokens({ access: 'a', refresh: 'r' }); await api.getMe()
  assert.equal(api.getRefresh(), 'new-r')
  globalThis.fetch = async () => new Response('<html>private trace</html>', { status: 500 })
  await assert.rejects(api.getMe(), (error) => error.status === 500 && error.code === 'invalid_response' && !JSON.stringify(error).includes('private trace'))
})

test('Cancelling while refresh waits prevents the protected retry', async () => {
  let release
  const ready = new Promise((resolve) => release = resolve)
  const { api, calls } = await setup(async (call) => call.path.includes('/refresh/') ? (await ready, ok({ access: 'new', refresh: 'new-r' })) : fail(401))
  api.setTokens({ access: 'a', refresh: 'r' })
  const controller = new AbortController(), task = api.request('/fixture/', { auth: true, signal: controller.signal })
  const rejection = assert.rejects(task, { name: 'AbortError' })
  await pause(5); controller.abort(); release(); await rejection
  assert.equal(calls.filter((call) => call.path.endsWith('/fixture/')).length, 1)
})

test('Web Locks prevent two tabs from rotating the same refresh token', async () => {
  let queue = Promise.resolve()
  const locks = { request: (_name, run) => { const task = queue.then(run); queue = task.catch(() => {}); return task } }
  let refreshes = 0
  const handler = async (call) => {
    if (call.path.includes('/refresh/')) { refreshes++; await pause(10); return ok({ access: 'new', refresh: 'new-r' }) }
    return call.headers.Authorization === 'Bearer new' ? ok(account) : fail(401)
  }
  const first = await setup(handler, { locks }); first.api.setTokens({ access: 'a', refresh: 'r' })
  const second = await setup(handler, { reset: false }); second.api.setTokens({ access: 'a', refresh: 'r' })
  await Promise.all([first.api.getMe(), second.api.getMe()])
  assert.equal(refreshes, 1); assert.equal(second.api.getRefresh(), 'new-r')
})

test('Late sign-in cannot resurrect a signed-out session', async () => {
  let release
  const { api } = await setup(() => new Promise((resolve) => release = () => resolve(ok({ user: account, tokens: { access: 'late', refresh: 'late-r' } }))))
  const pending = api.googleSignIn('fixture'), rejected = assert.rejects(pending, { status: 401 })
  await api.logout(); release(); await rejected
  assert.equal(api.hasTokens(), false)
})

test('An obsolete refresh cannot replace a newer login', async () => {
  let release
  const { api } = await setup((call) => call.path.includes('/refresh/') ? new Promise((resolve) => release = () => resolve(ok({ access: 'old-new', refresh: 'old-new-r' }))) : fail(401))
  api.setTokens({ access: 'old', refresh: 'old-r' })
  const pending = api.getMe(), rejected = assert.rejects(pending, { status: 401 })
  await pause(5); api.clearTokens(); api.setTokens({ access: 'different', refresh: 'different-r' }); release(); await rejected
  assert.equal(api.getAccess(), 'different')
})

test('Logout retries with the rotated refresh token', async () => {
  const { api, calls } = await setup((call) => call.path.includes('/refresh/') ? ok({ access: 'new', refresh: 'new-r' }) : call.headers.Authorization === 'Bearer new' ? ok(null) : fail(401))
  api.setTokens({ access: 'a', refresh: 'r' }); await api.logout()
  assert.equal(calls.at(-1).body.refresh, 'new-r'); assert.equal(api.hasTokens(), false)
})

test('A failed profile write exposes field errors without schema retries', async () => {
  const { api, calls } = await setup(() => fail(400, { city: ['This field is required.'] }))
  api.setTokens({ access: 'a', refresh: 'r' })
  await assert.rejects(api.saveProfile('CUSTOMER', {}), (error) => error.fields.city[0].includes('required'))
  assert.equal(calls.length, 1)
})

test('Health failures expose only availability, never database error details', async () => {
  const { api } = await setup(() => new Response(JSON.stringify({ status: 'unhealthy', database: { status: 'disconnected', error: 'private database connection' } }), { status: 503 }))
  assert.deepEqual(await api.getHealth(), { healthy: false })
})

test('Profile validation requires area/city while Places metadata stays optional', () => {
  assert.deepEqual(profileAddressErrors({ address_line: 'Model Town', city: 'Lahore', latitude: 31.48, longitude: 74.32 }), {})
  assert.deepEqual(profileAddressErrors({ address_line: 'Model Town', city: 'Lahore' }), {})
  assert.equal(Object.keys(profileAddressErrors({})).length, 2)
})

test('Worker PATCH preserves unchanged CNIC and sends normalized changes only', () => {
  const saved = { ...profile, cnic_number: '35202-1234567-2', categories: [{ id: 1 }], starting_price: '100.00', years_experience: 2 }
  const initial = workerValues(account, saved)
  assert.deepEqual(workerPayload({ ...initial, starting_price: '100' }, initial, saved, 'services'), {})
  assert.deepEqual(workerPayload({ ...initial, bio: 'new bio' }, initial, saved, 'services'), { bio: 'new bio' })
  assert.ok(validateWorker({ ...initial, city: '' }, 'location').city)
})

test('Each published site keeps its own API even with a build-time override', async () => {
  const source = await readFile(new URL('../src/config.js', import.meta.url), 'utf8')
  const config = source.replaceAll('import.meta.env', '({VITE_API_BASE_URL:"https://custom.example/"})')
  for (const [host, expected] of Object.entries({
    'gharwork.vercel.app': 'https://ghar-work-backend.vercel.app',
    'gharwork-dev.vercel.app': 'https://ghar-work-backend-develop.vercel.app',
    'localhost': 'https://custom.example',
  })) {
    const code = config.replace('globalThis.location?.hostname', JSON.stringify(host))
    const result = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))
    assert.equal(result.BASE_URL, expected)
  }
})
