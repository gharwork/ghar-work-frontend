import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const { chromium } = await import(process.env.QA_PLAYWRIGHT_MODULE || 'playwright')
const base = process.env.QA_BASE_URL || 'http://127.0.0.1:5187'
const backend = 'https://ghar-work-backend-develop.vercel.app'
const browser = await chromium.launch({ executablePath: process.env.QA_BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const results = [], contexts = [], browserErrors = []
await mkdir('artifacts/ui', { recursive: true })
const fontCss = await readFile('artifacts/ui/worker-fonts.css', 'utf8').catch(() => '')
const categories = [{ id: 1, service_name: 'Plumber', service_key: 'plumber' }, { id: 2, service_name: 'Electrician', service_key: 'electrician' }]
const userFor = (role = 'CUSTOMER', id = 7) => ({ id, first_name: 'Ali', last_name: 'Raza', email: 'fixture@example.invalid', phone: null, role_key: role, role_display_name: role, is_verified: true, is_active: true })
const profileFor = (worker = false) => ({ id: worker ? 11 : 3, user: 7, first_name: 'Ali', last_name: 'Raza', address_line: 'Model Town', city: 'Lahore', formatted_address: 'Model Town, Lahore', latitude: 31.48, longitude: 74.3, place_id: 'fixture-place', jobs_posted: 1, jobs_completed: 0, jobs_cancelled: 0, ...(worker ? { cnic_number: '35202-1234567-2', bio: 'Experienced electrician', years_experience: 5, starting_price: '1500.00', is_verified_worker: false, categories } : {}), updated_at: 'fixture-1' })
const jobFor = () => ({ id: 21, title: 'Repair kitchen pipe', description: 'Leaking tap', budget: '1200.00', service_category: categories[0], formatted_address: 'Model Town, Lahore', latitude: 31.48, longitude: 74.3, place_id: 'fixture-place', status: 'OPEN', customer_profile: profileFor(), created_at: '2026-10-30T10:00:00Z' })
const proposalFor = () => ({ id: 31, job_listing_id: 21, status: 'PENDING', quoted_price: '1100.00', message: 'Available today', worker_profile: profileFor(true), created_at: '2026-10-30T10:00:00Z' })
const bookingFor = (status = 'PENDING_CONFIRMATION') => ({ id: 41, job_listing_id: 21, status, price_snapshot: '1100.00', formatted_address: 'Model Town, Lahore', customer_profile: profileFor(), worker_profile: profileFor(true), status_events: [{ id: 1, from_status: null, to_status: status, created_at: '2026-10-30T10:00:00Z', note: '' }] })
const shown = async (locator) => { await locator.waitFor({ state: 'visible' }); assert.equal(await locator.isVisible(), true) }
const nav = (page, name) => page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('button', { name, exact: true }).click()
const button = (page, name) => page.getByRole('button', { name, exact: true })
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function fixture(options = {}) {
  const state = { user: options.user || null, profile: options.profile || null, jobs: [jobFor()], proposals: [proposalFor()], booking: null, calls: [], unexpected: [], ...options }
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', serviceWorkers: 'block' })
  contexts.push(context)
  await context.addInitScript(({ authenticated, googleUnavailable }) => {
    if (!localStorage.getItem('fixture-initialized')) {
      localStorage.setItem('lang', 'en'); localStorage.setItem('theme', 'light'); localStorage.setItem('fixture-initialized', '1')
      if (authenticated) { localStorage.setItem('gw_access', 'fixture-access'); localStorage.setItem('gw_refresh', 'fixture-refresh') }
    }
    let callback
    window.google = { accounts: { id: { initialize: (config) => { callback = config.callback }, renderButton: (element) => {
      const button = document.createElement('button'); button.textContent = 'Continue with Google'; button.onclick = () => callback({ credential: 'fixture-google-token' }); element.append(button)
    } } } }
    if (googleUnavailable) delete window.google
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition: (success) => success({ coords: { latitude: 31.48, longitude: 74.3 } }) } })
  }, { authenticated: !!state.user, googleUnavailable: !!state.googleUnavailable })
  await context.route('**/*', async (route) => {
    const request = route.request(), url = new URL(request.url())
    if (url.origin === base) return route.continue()
    if (url.hostname === 'accounts.google.com') return state.googleUnavailable ? route.abort() : route.fulfill({ contentType: 'text/javascript', body: `window.google={accounts:{id:{initialize:function(c){window.fixtureCredential=c.callback},renderButton:function(el){var b=document.createElement('button');b.textContent='Continue with Google';b.onclick=function(){window.fixtureCredential({credential:'fixture-google-token'})};el.append(b)}}}}` })
    if (url.hostname === 'fonts.googleapis.com') return route.fulfill({ contentType: 'text/css', body: fontCss })
    if (url.hostname === 'fonts.gstatic.com') return route.fulfill({ contentType: 'font/ttf', path: `artifacts/ui/fonts/${url.pathname.split('/').pop()}` })
    if (url.origin !== backend) return route.abort()
    const path = url.pathname.replace('/api/v1', ''), method = request.method(), body = request.postDataJSON()
    state.calls.push({ path, method, body, query: Object.fromEntries(url.searchParams), authorization: request.headers().authorization })
    const respond = (data, status = 200, message = '', extra = {}) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ success: status < 400, message, data, ...extra }) })
    const paginated = (data) => respond(data, 200, '', { pagination: { count: data.length, total_pages: 1, current_page: 1, page_size: 10, next: null, previous: null } })
    if (path === '/') return route.fulfill({ status: state.unhealthy ? 503 : 200, contentType: 'application/json', body: JSON.stringify({ status: state.unhealthy ? 'unhealthy' : 'healthy', database: { status: state.unhealthy ? 'disconnected' : 'connected', error: 'private connection detail' } }) })
    if (path === '/auth/me/') {
      if (state.meFailure) return route.fulfill({ status: 500, contentType: 'text/html', body: '<html>private traceback</html>' })
      return respond({ ...state.user, customer_profile_id: state.user?.role_key === 'CUSTOMER' ? state.profile?.id ?? null : null, worker_profile_id: state.user?.role_key === 'WORKER' ? state.profile?.id ?? null : null })
    }
    if (path === '/auth/google/') {
      state.user = userFor(); state.profile = profileFor()
      return respond({ is_new_user: false, user: state.user, tokens: { access: 'fixture-access', refresh: 'fixture-refresh' } })
    }
    if (path === '/auth/phone/request-otp/') return body.phone === 'bad' ? respond({ phone: ['Invalid phone.'] }, 400, 'Validation failed.') : respond({ expires_in: 300 }, 200, 'OTP 898823')
    if (path === '/auth/phone/verify-otp/') {
      if (body.code !== '123456') return respond(null, 400, 'Invalid OTP.')
      if (body.purpose === 'phone_link') { state.user.phone = '+923001234567'; return respond(state.user) }
      state.user = { ...userFor(null), first_name: null, last_name: null }; state.profile = null
      return respond({ is_new_user: true, user: state.user, tokens: { access: 'fixture-access', refresh: 'fixture-refresh' } })
    }
    if (path === '/auth/role/') { state.user.role_key = body.role_key; state.user.role_display_name = body.role_key; return respond(state.user) }
    if (path === '/auth/logout/') return respond(null)
    if (path === '/auth/token/refresh/') return respond(null, 401, 'Session expired')
    if (path === '/roles/') return paginated([{ id: 1, role_key: 'CUSTOMER', role_display_name: 'Customer' }, { id: 2, role_key: 'WORKER', role_display_name: 'Worker' }, { id: 3, role_key: 'ADMIN', role_display_name: 'Admin' }])
    if (path === '/categories/') return state.categoryFailure ? respond(null, 503, 'Categories unavailable') : respond([categories[(url.searchParams.get('page') || '1') === '1' ? 0 : 1]], 200, '', { pagination: { next: (url.searchParams.get('page') || '1') === '1' ? 'next' : null } })
    if (path === '/users/') return paginated([state.user, { ...userFor('CUSTOMER', 8), first_name: 'Sara' }])
    if (path === '/users/8/') return respond({ id: 8, ...body }, 200, 'Account updated')
    if (path === '/profiles/customers/' && method === 'GET') return state.user?.role_key === 'ADMIN' ? paginated([profileFor()]) : respond(null, 403, 'Admin only')
    if (path === '/profiles/workers/' && method === 'GET') return state.user?.role_key === 'ADMIN' ? paginated([profileFor(true)]) : respond(null, 403, 'Admin only')
    if (/^\/profiles\/(customers|workers)\/(\d+\/)?$/.test(path)) {
      const worker = path.includes('/workers/')
      if (method === 'GET') return state.user?.role_key === 'ADMIN' || !state.user || (worker && state.user.role_key === 'CUSTOMER') ? respond(profileFor(worker)) : state.profile ? respond(state.profile) : respond(null, 404, 'Profile does not exist.')
      if (method === 'DELETE') { state.profile = null; return respond(null) }
      if (state.rejectSave) return respond({ cnic_number: ['CNIC already registered.'] }, 400, 'Validation failed.')
      if (state.delaySave) await pause(state.delaySave)
      state.profile = { ...(state.profile || { id: worker ? 11 : 3, user: 7, is_verified_worker: false }), ...body, ...(body.categories ? { categories: categories.filter((category) => body.categories.includes(category.id)) } : {}), updated_at: `fixture-${Date.now()}` }
      return respond(state.profile, 200, 'Profile saved')
    }
    if (path === '/customer/job-listings/' || path === '/worker/job-listings/' || path === '/job-listings/') {
      if (method === 'GET') return paginated(state.profile ? state.jobs : [])
      const job = { ...jobFor(), ...body, service_category: categories.find((item) => item.id === body.service_category) }; state.jobs = [job]
      return respond(job, 201, 'Job posted')
    }
    if (path === '/customer/job-listings/21/') {
      if (method === 'PATCH') Object.assign(state.jobs[0], body)
      return respond(state.jobs[0])
    }
    if (path === '/customer/job-listings/21/proposals/') return paginated(state.proposals)
    if (path === '/customer/proposals/31/approve/') { state.booking = bookingFor(); state.jobs[0].status = 'ASSIGNED'; return respond(state.booking, 200, 'Worker selected') }
    if (path === '/customer/job-listings/21/cancel/') { state.jobs[0].status = 'CANCELLED'; return respond(state.jobs[0], 200, 'Job cancelled') }
    if (path === '/worker/job-listings/21/proposals/') { state.proposals = [{ ...proposalFor(), ...body }]; return respond(state.proposals[0], 201, 'Proposal sent') }
    if (path === '/worker/proposals/') return paginated(state.profile ? state.proposals : [])
    if (path === '/worker/proposals/31/withdraw/') { state.proposals[0].status = 'WITHDRAWN'; return respond(state.proposals[0], 200, 'Proposal withdrawn') }
    if (path === '/bookings/') return paginated(state.booking ? [state.booking] : [])
    if (path === '/bookings/41/') return respond(state.booking)
    if (path === '/bookings/41/available-actions/') {
      const role = state.user.role_key, status = state.booking.status
      const actions = status === 'PENDING_CONFIRMATION' ? role === 'WORKER' ? ['accept', 'decline'] : ['cancel'] : status === 'IN_PROGRESS' ? ['complete', 'cancel'] : status === 'CANCEL_REQUESTED' ? role === 'WORKER' ? [] : ['resolve_cancel_request'] : []
      return respond({ actions })
    }
    if (/^\/bookings\/41\/(accept|decline|complete|cancel|cancel-request\/resolve)\/$/.test(path)) {
      const action = path.split('/')[3]
      if (action === 'complete') state.booking.status = 'DONE'
      if (action === 'accept') state.booking.status = 'IN_PROGRESS'
      if (action === 'decline') state.booking.status = 'CANCELLED'
      if (action === 'cancel') state.booking.status = state.user.role_key === 'WORKER' ? 'CANCEL_REQUESTED' : 'CANCELLED'
      if (action === 'cancel-request') state.booking.status = body.decision === 'REJECT' ? 'IN_PROGRESS' : 'CANCELLED'
      state.booking.status_events.push({ id: 2, to_status: state.booking.status, created_at: '2026-10-30T12:00:00Z', note: body?.reason || '' })
      return respond(state.booking, 200, 'Booking updated')
    }
    state.unexpected.push(`${method} ${path}`); return respond(null, 500, 'Unexpected fixture request')
  })
  const page = await context.newPage(); page.setDefaultTimeout(8000)
  page.on('pageerror', (error) => browserErrors.push(error.message))
  await page.goto(`${base}/${options.hash || ''}`)
  return { page, context, state }
}

async function check(name, run) {
  if (process.argv[2] && !name.includes(process.argv[2])) return
  try { await run(); results.push({ name, passed: true }); console.log(`PASS ${name}`) }
  catch (error) { results.push({ name, passed: false, error: error.message }); console.error(`FAIL ${name}: ${error.stack}`) }
}

async function newPhoneUser(role) {
  const fixtureState = await fixture(), { page } = fixtureState
  await page.getByRole('button', { name: /Sign in with phone/ }).click(); await page.getByRole('textbox', { name: 'Phone number *', exact: true }).fill('03001234567'); await button(page, 'Send verification code').click()
  await page.getByLabel('Six-digit code').fill('000000'); await button(page, 'Verify and continue').click(); await shown(page.getByText('Invalid OTP.', { exact: true }))
  await page.getByLabel('Six-digit code').fill('123456'); await button(page, 'Verify and continue').click()
  await page.getByRole('radio', { name: new RegExp(role === 'CUSTOMER' ? 'Customer' : 'Worker') }).check(); await button(page, 'Confirm permanent role').click()
  return fixtureState
}

try {
  await check('Guest catalogue pagination, search and responsive layouts', async () => {
    const { page, state } = await fixture(); await button(page, 'Explore home services').click(); await shown(page.getByRole('heading', { name: 'Electrician', exact: true }))
    assert.equal(state.calls.filter((call) => call.path === '/categories/').length, 2)
    await page.getByLabel('Search categories').fill('missing'); await shown(page.getByRole('heading', { name: 'No categories found' })); await button(page, 'Clear search').click()
    await shown(page.getByRole('heading', { name: 'Electrician', exact: true })); await page.evaluate(() => document.fonts.ready)
    for (const width of [320, 390, 768, 1024, 1440]) { await page.setViewportSize({ width, height: 1000 }); await pause(80); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `overflow ${width}: ${JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('body *')].filter(el => el.getBoundingClientRect().right > innerWidth + 1).map(el => ({ tag: el.tagName, class: el.className, width: el.getBoundingClientRect().width, right: el.getBoundingClientRect().right })).slice(0, 12)))}`) }
    await page.screenshot({ path: 'artifacts/ui/integration-guest.png', fullPage: true }); assert.deepEqual(state.unexpected, [])
  })
  await check('Phone OTP errors, permanent customer role, profile creation and reload', async () => {
    const { page, state } = await newPhoneUser('CUSTOMER'); await shown(page.getByRole('heading', { name: 'Complete your profile' }))
    await page.getByLabel('First name').fill('Ali'); await page.getByLabel('Last name').fill('Raza'); await page.getByLabel('Area / street address').fill('Model Town'); await page.getByLabel('City', { exact: false }).fill('Lahore')
    await button(page, 'Save profile').click(); await shown(page.getByRole('heading', { name: 'Welcome home, Ali.' })); await page.reload(); await shown(page.getByRole('heading', { name: 'Welcome home, Ali.' }))
    assert.equal(state.profile.city, 'Lahore'); assert.ok(!(await page.locator('body').innerText()).includes('898823')); assert.deepEqual(state.unexpected, [])
  })
  await check('Google exchange and account restoration precede dashboard', async () => {
    const { page, state } = await fixture(); await button(page, 'Continue with Google').click(); await shown(page.getByRole('heading', { name: 'Welcome home, Ali.' }))
    assert.deepEqual(state.calls.filter((call) => call.path.startsWith('/auth/')).map((call) => call.path), ['/auth/google/', '/auth/me/']); assert.deepEqual(state.unexpected, [])
  })
  await check('Failed Google script loads can retry and complete sign-in', async () => {
    const { page, state } = await fixture({ googleUnavailable: true }); await shown(button(page, 'Retry Google sign-in')); state.googleUnavailable = false; await button(page, 'Retry Google sign-in').click(); await button(page, 'Continue with Google').click(); await shown(page.getByRole('heading', { name: 'Welcome home, Ali.' })); assert.deepEqual(state.unexpected, [])
  })
  await check('Four-step worker creation validates services, identity and location', async () => {
    const { page, state } = await newPhoneUser('WORKER'); await page.getByLabel('First name').fill('Ali'); await page.getByLabel('Last name').fill('Raza'); await page.getByLabel('CNIC number').fill('35202-1234567-2')
    await button(page, 'Continue').click(); await page.getByRole('checkbox', { name: 'Electrician', exact: true }).check(); await button(page, 'Continue').click()
    await page.getByLabel('Area / street address').fill('Gulberg'); await page.getByLabel('City', { exact: false }).fill('Lahore'); await button(page, 'Continue').click(); await button(page, 'Save worker profile').click()
    await shown(page.getByRole('heading', { name: 'Welcome back, Ali.' })); assert.deepEqual(state.calls.find((call) => call.path === '/profiles/workers/' && call.method === 'POST').body.categories, [2]); assert.deepEqual(state.unexpected, [])
  })
  await check('Customer partial edits invalidate geodata and phone linking keeps tokens', async () => {
    const { page, state } = await fixture({ user: userFor(), profile: profileFor(), hash: '#account' }); await button(page, 'Edit profile').click(); await page.getByLabel('City', { exact: false }).fill('Karachi'); await button(page, 'Save changes').click()
    await shown(button(page, 'Edit profile')); const patch = state.calls.find((call) => call.method === 'PATCH'); assert.equal(patch.body.city, 'Karachi'); assert.equal(patch.body.latitude, null); assert.equal(patch.body.cnic_number, undefined)
    await button(page, 'Link phone number').click(); await page.getByRole('textbox', { name: 'Phone number *', exact: true }).fill('03001234567'); await button(page, 'Send verification code').click(); await page.getByLabel('Six-digit code').fill('123456'); await button(page, 'Verify and continue').click()
    await shown(page.getByText('+923001234567', { exact: true })); assert.equal(await page.evaluate(() => localStorage.getItem('gw_refresh')), 'fixture-refresh'); assert.deepEqual(state.unexpected, [])
  })
  await check('Confirmed profile deletion retains the account and role', async () => {
    const { page, state } = await fixture({ user: userFor(), profile: profileFor(), hash: '#account' }); await button(page, 'Delete my profile').click(); await page.getByRole('dialog').getByRole('button', { name: 'Cancel', exact: true }).click(); assert.ok(!state.calls.some((call) => call.method === 'DELETE'))
    await button(page, 'Delete my profile').click(); await button(page, 'Yes, delete profile').click(); await shown(page.getByRole('heading', { name: 'Complete your profile' })); assert.equal(state.user.role_key, 'CUSTOMER'); assert.deepEqual(state.unexpected, [])
  })
  await check('Customer posts a real-shaped job, edits it, approves a proposal and opens booking', async () => {
    const { page, state } = await fixture({ user: userFor(), profile: profileFor(), hash: '#jobs/new/1' }); await page.getByLabel('Job title').fill('Repair kitchen pipe'); await page.getByLabel('Budget').fill('1200'); await button(page, 'Post job').click(); await shown(page.getByRole('heading', { name: 'Repair kitchen pipe' }).first())
    await button(page, 'Edit job').click(); await page.getByLabel('Job title').fill('Repair kitchen pipe today'); await button(page, 'Save changes').click(); await shown(page.getByRole('heading', { name: 'Repair kitchen pipe today' }).first())
    await button(page, 'Approve proposal').click(); await page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await shown(page.getByRole('heading', { name: 'Booking details' })); assert.equal(state.booking.status, 'PENDING_CONFIRMATION'); assert.deepEqual(state.unexpected, [])
    await page.screenshot({ path: 'artifacts/ui/integration-booking.png', fullPage: true })
  })
  await check('Worker finds jobs, sends one proposal and withdraws it', async () => {
    const { page, state } = await fixture({ user: userFor('WORKER'), profile: profileFor(true), hash: '#jobs' }); await button(page, 'View & propose').click(); await page.getByLabel('Your price for the whole job').fill('1100'); await page.getByLabel('Message & availability').fill('Available today'); await button(page, 'Send proposal').click()
    await shown(page.getByRole('heading', { name: 'My proposals' })); await button(page, 'Withdraw proposal').click(); await button(page, 'Confirm withdrawal').click(); await shown(page.getByRole('article').getByText('Withdrawn', { exact: true })); assert.equal(state.proposals[0].status, 'WITHDRAWN'); assert.deepEqual(state.unexpected, [])
  })
  await check('Worker accepts and completes bookings using server-available actions', async () => {
    const { page, state } = await fixture({ user: userFor('WORKER'), profile: profileFor(true), booking: bookingFor(), hash: '#bookings/41' }); await button(page, 'Accept booking').click(); await page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await shown(button(page, 'Mark completed'))
    await button(page, 'Mark completed').click(); await page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await shown(page.getByText('No actions are available for this booking.')); assert.equal(state.booking.status, 'DONE'); assert.deepEqual(state.unexpected, [])
  })
  await check('Worker declines pending bookings after confirmation', async () => {
    const { page, state } = await fixture({ user: userFor('WORKER'), profile: profileFor(true), booking: bookingFor(), hash: '#bookings/41' }); await button(page, 'Decline booking').click(); await page.getByLabel('Note (optional)').fill('Unavailable today'); await page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await shown(page.getByText('No actions are available for this booking.')); assert.equal(state.booking.status, 'CANCELLED'); assert.equal(state.calls.find((call) => call.path.endsWith('/decline/')).body.note, 'Unavailable today'); assert.deepEqual(state.unexpected, [])
  })
  await check('Worker cancellation requires a reason and creates a pending decision', async () => {
    const { page, state } = await fixture({ user: userFor('WORKER'), profile: profileFor(true), booking: bookingFor('IN_PROGRESS'), hash: '#bookings/41' }); await button(page, 'Request cancellation').click(); await page.getByLabel('Reason').fill('Emergency'); await page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await shown(page.getByText('No actions are available for this booking.')); assert.equal(state.booking.status, 'CANCEL_REQUESTED'); assert.equal(state.calls.find((call) => call.path.endsWith('/cancel/')).body.reason, 'Emergency'); assert.deepEqual(state.unexpected, [])
  })
  await check('Customer cancellation sends the explicit reopen-listing choice', async () => {
    const { page, state } = await fixture({ user: userFor(), profile: profileFor(), booking: bookingFor('IN_PROGRESS'), hash: '#bookings/41' }); await button(page, 'Cancel / change worker').click(); await page.getByRole('radio', { name: /Cancel the entire job/ }).check(); await page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await shown(page.getByText('No actions are available for this booking.')); assert.equal(state.calls.find((call) => call.path.endsWith('/cancel/')).body.reopen_listing, false); assert.deepEqual(state.unexpected, [])
  })
  await check('Customer resolves worker cancellation with the selected decision', async () => {
    const { page, state } = await fixture({ user: userFor(), profile: profileFor(), booking: bookingFor('CANCEL_REQUESTED'), hash: '#bookings/41' }); await button(page, 'Resolve cancellation').click(); await page.getByLabel('Decision').selectOption('REJECT'); await page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await shown(button(page, 'Mark completed'))
    assert.equal(state.calls.find((call) => call.path.endsWith('/cancel-request/resolve/')).body.decision, 'REJECT'); assert.deepEqual(state.unexpected, [])
  })
  await check('Admin account actions, verification and customer permission gates', async () => {
    const { page, state } = await fixture({ user: userFor('ADMIN'), hash: '#admin' }); await shown(page.getByRole('heading', { name: 'Account management' })); assert.equal(await button(page, 'Deactivate').first().isDisabled(), true)
    await button(page, 'Deactivate').last().click(); await button(page, 'Confirm change').click(); await shown(page.getByText('Account updated', { exact: true })); assert.deepEqual(state.calls.find((call) => call.path === '/users/8/').body, { is_active: false })
    await button(page, 'Workers').click(); await button(page, 'Verify').click(); await button(page, 'Confirm change').click(); assert.deepEqual(state.calls.find((call) => call.path === '/profiles/workers/11/' && call.method === 'PATCH').body, { is_verified_worker: true }); assert.deepEqual(state.unexpected, [])
    const customer = await fixture({ user: userFor(), profile: profileFor(), hash: '#admin' }); await shown(customer.page.getByRole('heading', { name: 'Admin access only' })); assert.ok(!customer.state.calls.some((call) => call.path === '/users/'))
  })
  await check('Public worker privacy and service outage notice', async () => {
    const { page, state } = await fixture({ hash: '#worker/11', unhealthy: true }); await shown(page.getByRole('heading', { name: 'Ali Raza', exact: true })); await shown(page.getByText('GharWork is temporarily unavailable. Please try again shortly.', { exact: true }))
    assert.doesNotMatch(await page.locator('body').innerText(), /35202-1234567-2|Model Town|private connection detail/); assert.equal(state.calls.find((call) => call.path === '/profiles/workers/11/').authorization, undefined)
    state.unhealthy = false; await button(page, 'Check again').click(); await page.getByText('GharWork is temporarily unavailable. Please try again shortly.', { exact: true }).waitFor({ state: 'hidden' }); assert.deepEqual(state.unexpected, [])
  })
  await check('Account server errors retain tokens and recover on retry', async () => {
    const { page, state } = await fixture({ user: userFor(), profile: profileFor(), meFailure: true }); await shown(page.getByRole('heading', { name: 'Unable to load your account' })); assert.equal(await page.evaluate(() => localStorage.getItem('gw_refresh')), 'fixture-refresh'); assert.doesNotMatch(await page.locator('body').innerText(), /private traceback/)
    state.meFailure = false; await button(page, 'Try again').click(); await shown(page.getByRole('heading', { name: 'Welcome home, Ali.' })); assert.deepEqual(state.unexpected, [])
  })
  await check('Unsaved profile edits guard navigation and Urdu dark layouts fit mobile', async () => {
    const { page, state } = await fixture({ user: userFor(), profile: profileFor(), hash: '#account' }); await button(page, 'Edit profile').click(); await page.getByLabel('First name').fill('Edited'); await nav(page, 'Overview'); await shown(page.getByRole('dialog', { name: 'Discard unsaved changes?' })); await button(page, 'Keep editing').click(); assert.equal(await page.getByLabel('First name').inputValue(), 'Edited')
    await nav(page, 'Overview'); await button(page, 'Discard changes').click(); await shown(page.getByRole('heading', { name: 'Welcome home, Ali.' })); await button(page, 'Change theme').click(); await button(page, 'اردو').click(); await page.setViewportSize({ width: 320, height: 1000 }); await pause(120)
    assert.equal(await page.locator('html').getAttribute('lang'), 'ur'); assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark'); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false); assert.deepEqual(state.unexpected, [])
    await page.screenshot({ path: 'artifacts/ui/integration-urdu-mobile.png', fullPage: true })
  })
  await check('Cross-tab sign-out removes the other tab account screen', async () => {
    const { page, context } = await fixture({ user: userFor(), profile: profileFor() }); await shown(page.getByRole('heading', { name: 'Welcome home, Ali.' })); const other = await context.newPage(); await other.goto(base); await shown(other.getByRole('heading', { name: 'Welcome home, Ali.' }))
    await button(page, 'Sign out').click(); await shown(other.getByRole('button', { name: /Sign in with phone/ })); assert.equal(await other.evaluate(() => localStorage.getItem('gw_refresh')), null)
  })
  await check('No uncaught browser errors', async () => assert.deepEqual(browserErrors, []))
} finally {
  for (const context of contexts) await context.close().catch(() => {})
  await browser.close()
  await writeFile('artifacts/ui/final-integration-browser-results.json', JSON.stringify({ testedAt: new Date().toISOString(), mocked: true, results }, null, 2))
}
assert.ok(results.every((result) => result.passed), 'Browser integration checks failed')
