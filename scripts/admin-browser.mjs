import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { apiGet, base, credentials, launchBrowser, openAs, serverLogs, startStack, stopStack } from './admin-test-harness.mjs'

const checks = [], errors = []
let browser, output
const button = (scope, name) => scope.getByRole('button', { name, exact: typeof name === 'string' })
const row = (page, name) => page.getByRole('row', { name })
const heading = (page, name) => page.getByRole('heading', { name, exact: true }).waitFor()
const toast = (page, text) => page.getByText(text, { exact: true }).first().waitFor()
const dialog = (page) => page.getByRole('dialog')
const go = async (page, name, title = name) => {
  await button(page.getByRole('navigation', { name: 'Admin navigation' }), new RegExp(`^${name}`)).click()
  await heading(page, title)
}
const check = async (name, run) => { await run(); checks.push(name); console.log(`PASS ${name}`) }
const shot = (page, name) => page.screenshot({ path: `${output}/${name}.png`, fullPage: true })

try {
  const stack = await startStack()
  output = stack.output
  const { admin, customer, ids } = stack.sessions
  browser = await launchBrowser()
  const page = await openAs(browser, null, 'admin', errors)
  const signIn = async (password) => {
    await page.getByLabel('Username').fill(credentials.username)
    await page.getByLabel('Password', { exact: true }).fill(password)
    await button(page, 'Sign in').click()
  }

  await check('The /admin sign-in form rejects bad credentials and opens the dashboard', async () => {
    await heading(page, 'GharWork admin')
    assert.equal(await button(page, 'Sign in').isDisabled(), true)
    await signIn('wrong-password')
    await page.getByRole('alert').filter({ hasText: 'Incorrect username or password.' }).waitFor()
    await shot(page, 'login')
    await signIn(credentials.password)
    await heading(page, 'Dashboard')
    await button(page, /Total users\s*17/).waitFor()
    await button(page, /Awaiting verification\s*1/).waitFor()
    await button(page, /Cancellation requests to resolve\s*1/).waitFor()
    await shot(page, 'dashboard')
  })

  await check('Users: search, pagination, guarded deactivation and reactivation', async () => {
    await go(page, 'Users')
    await page.getByText('Showing 1–10 of 17').waitFor()
    await button(page, 'Next').click()
    await page.getByText('Page 2 of 2').waitFor()
    await page.getByLabel('Search users').fill('Ada')
    assert.equal(await button(row(page, /Ada Admin/), 'Deactivate').isDisabled(), true)
    await page.getByLabel('Search users').fill('Sara')
    await button(row(page, /Sara Khan/), 'Deactivate').click()
    assert.equal(await button(dialog(page), 'Deactivate account').isDisabled(), true)
    await dialog(page).getByLabel(/^Reason/).fill('Fraud report confirmed')
    await button(dialog(page), 'Deactivate account').click()
    await toast(page, 'Account deactivated.')
    await row(page, /Sara Khan.*Inactive/).waitFor()
    const saved = await apiGet('/users/?search=Sara', admin)
    assert.equal(saved.body.data[0].is_active, false)
    await button(row(page, /Sara Khan/), 'Activate').click()
    await button(dialog(page), 'Activate account').click()
    await row(page, /Sara Khan.*Active/).waitFor()
  })

  await check('Verification queue approves a worker and clears the badge', async () => {
    await go(page, 'Verification', 'Verification queue')
    await button(row(page, /Usman Worker/), 'Review').click()
    await dialog(page).getByText('35202-0000000-1').waitFor()
    await button(dialog(page), 'Verify worker').click()
    await toast(page, 'Worker verified.')
    await page.getByRole('heading', { name: 'No records found' }).waitFor()
    await button(page.getByRole('navigation', { name: 'Admin navigation' }), 'Verification').waitFor()
  })

  await check('Workers: removing verification needs a note; linked profiles cannot be deleted', async () => {
    await go(page, 'Workers')
    await button(row(page, /Usman Worker.*Verified/), 'Review').click()
    assert.equal(await button(dialog(page), 'Remove verification').isDisabled(), true)
    await dialog(page).getByLabel(/^Review note/).fill('CNIC image unreadable')
    await button(dialog(page), 'Remove verification').click()
    await row(page, /Usman Worker.*Declined/).waitFor()
    await button(row(page, /Usman Worker/), 'Delete').click()
    await button(dialog(page), 'Delete profile').click()
    await dialog(page).getByRole('alert').filter({ hasText: 'linked to jobs or bookings' }).waitFor()
    await button(dialog(page), 'Cancel').click()
    await go(page, 'Customers')
    await row(page, /Sara Khan/).waitFor()
  })

  await check('Bookings: a cancellation request is approved with a note', async () => {
    await go(page, 'Bookings')
    await page.getByLabel('Status', { exact: true }).selectOption('CANCEL_REQUESTED')
    await button(row(page, new RegExp(`#${ids.disputed}\\b`)), 'Resolve').click()
    await dialog(page).getByText('Status history').first().waitFor()
    await dialog(page).getByLabel('Decision note').fill('Worker unreachable for two days')
    await button(dialog(page), 'Approve cancellation').click()
    await toast(page, 'Cancellation approved.')
    await button(page, 'Clear filters').click()
    await row(page, new RegExp(`#${ids.disputed}\\b.*Cancelled`)).waitFor()
    assert.equal((await apiGet(`/bookings/${ids.disputed}/`, admin)).body.data.status, 'CANCELLED')
    await button(row(page, new RegExp(`#${ids.running}\\b`)), 'View').click()
    await button(dialog(page), 'Close').click()
  })

  await check('Job listings: only open listings can be removed, with a reason', async () => {
    await go(page, 'Job listings')
    assert.equal(await button(row(page, /Paint the gate/), 'Remove').isDisabled(), true)
    await button(row(page, /Fix kitchen tap/), 'Remove').click()
    assert.equal(await button(dialog(page), 'Remove listing').isDisabled(), true)
    await dialog(page).getByLabel(/^Reason/).fill('Duplicate posting')
    await button(dialog(page), 'Remove listing').click()
    await row(page, /Fix kitchen tap.*Cancelled/).waitFor()
    assert.equal(await button(row(page, /Fix kitchen tap/), 'Remove').isDisabled(), true)
    await page.getByLabel('Search jobs').fill('ceiling')
    await page.getByText('Showing 1–1 of 1').waitFor()
    await row(page, /Install ceiling fan/).waitFor()
  })

  await check('Categories: create, reject duplicates, rename and hide', async () => {
    await go(page, 'Categories', 'Service categories')
    await button(page, 'Add category').click()
    await dialog(page).getByLabel(/^Category name/).fill('AC Repair')
    await button(dialog(page), 'Create category').click()
    await row(page, /AC Repair.*AC_REPAIR/).waitFor()
    await button(page, 'Add category').click()
    await dialog(page).getByLabel(/^Category name/).fill('ac repair')
    await button(dialog(page), 'Create category').click()
    await dialog(page).getByRole('alert').filter({ hasText: 'already exists' }).waitFor()
    await button(dialog(page), 'Cancel').click()
    await button(row(page, /AC Repair/), 'Rename').click()
    await dialog(page).getByLabel(/^Category name/).fill('AC Service')
    await button(dialog(page), 'Save name').click()
    await button(row(page, /AC Service.*AC_REPAIR/), 'Hide').click()
    await button(dialog(page), 'Hide category').click()
    await row(page, /AC Service.*Inactive/).waitFor()
    const visible = (await apiGet('/categories/', admin)).body.data.map((item) => item.service_key)
    assert.deepEqual(visible.sort(), ['ELECTRICAL', 'PLUMBING'])
  })

  await check('Audit log records every action and can be filtered', async () => {
    await go(page, 'Audit log')
    await page.getByText(/Showing 1–\d+ of 9/).waitFor()
    await row(page, /Ada Admin.*Account deactivated.*Sara Khan.*Fraud report confirmed/).waitFor()
    await page.getByLabel('Action', { exact: true }).selectOption('CATEGORY_CREATED')
    await page.getByText('Showing 1–1 of 1').waitFor()
    await shot(page, 'audit')
    await go(page, 'Dashboard')
    await page.getByText('Recent admin activity').waitFor()
    await page.getByRole('listitem').filter({ hasText: 'Ada Admin' }).first().waitFor()
  })

  await check('Customers are blocked in the interface and by the API', async () => {
    const guest = await openAs(browser, customer, 'admin', errors)
    await heading(guest, 'GharWork admin')
    await guest.getByText(/non-admin account/).waitFor()
    await guest.goto(`${base}/#admin`)
    await guest.getByRole('navigation', { name: 'Main navigation' }).waitFor()
    assert.equal(await guest.getByText('Admin console').count(), 0)
    for (const path of ['/admin/stats/', '/admin/audit-logs/', '/admin/bookings/', '/users/'])
      assert.equal((await apiGet(path, customer)).status, 403, path)
  })

  await check('Mobile, dark and Urdu layouts fit without horizontal overflow', async () => {
    const phone = await openAs(browser, admin, 'admin', errors, { width: 390, height: 844 })
    await heading(phone, 'Dashboard')
    await button(phone, 'Open admin menu').click()
    await button(dialog(phone), /^Bookings/).click()
    await heading(phone, 'Bookings')
    await phone.goto(base + '/admin/settings')
    await phone.getByRole('radio', { name: 'Dark', exact: true }).check()
    await phone.getByLabel('Language', { exact: true }).selectOption('ur')
    await phone.goto(base + '/admin/bookings')
    await phone.getByRole('heading', { name: 'بکنگ', exact: true }).waitFor()
    assert.equal(await phone.locator('html').getAttribute('data-theme'), 'dark')
    assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    await shot(phone, 'mobile-dark-urdu')
    await shot(phone, 'mobile-dashboard-dark-urdu')
  })

  await check('An admin can publish site colors to another browser and restore the logo palette', async () => {
    const visitor = await openAs(browser, null, '', errors, { width: 390, height: 844 })
    const accent = p => p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--site-light').trim())
    await go(page, 'Settings', 'Site appearance')
    await page.getByLabel('Heading style').selectOption('arena')
    await page.getByLabel('Card shadows').selectOption('raised')
    await page.getByLabel('Light mode accent').fill('#075230')
    await button(page, 'Publish changes').click()
    await page.getByText('Site appearance saved.').waitFor()
    assert.equal(await accent(page), '#075230')
    assert.equal(await page.locator('html').getAttribute('data-heading-style'), 'arena')
    await visitor.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue('--site-light').trim() === '#075230', null, { timeout: 25000 })
    await visitor.reload()
    await visitor.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue('--site-light').trim() === '#075230')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.getByRole('radio', { name: 'Dark', exact: true }).check()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    await shot(page, 'mobile-theme-settings')
    await button(page, 'Restore logo colors').click()
    await button(page, 'Publish changes').click()
    await page.getByText('Site appearance saved.').waitFor()
    await visitor.context().close()
  })

  await check('Signing out returns to the sign-in form and ends the session', async () => {
    await button(page, 'Sign out').click()
    await heading(page, 'GharWork admin')
    await page.reload()
    await heading(page, 'GharWork admin')
    assert.equal(await page.evaluate(() => localStorage.getItem('gw_refresh')), null)
  })

  assert.deepEqual(errors, [])
  await writeFile(`${output}/results.json`, JSON.stringify({ checks, errors, backend: 'real Django API on isolated SQLite' }, null, 2))
  console.log(`Completed ${checks.length} admin console scenarios. Report: ${output}/results.json`)
} catch (error) {
  if (output) await writeFile(`${output}/failure.txt`, `${error.stack}\n${serverLogs()}`)
  if (browser) for (const [index, context] of browser.contexts().entries())
    for (const page of context.pages()) await page.screenshot({ path: `${output}/failure-${index}.png`, fullPage: true }).catch(() => {})
  throw error
} finally {
  await browser?.close()
  stopStack()
}
