import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const { chromium } = await import(
  process.env.QA_PLAYWRIGHT_MODULE || 'playwright'
)
const base = process.env.QA_BASE_URL || 'http://127.0.0.1:5187'
const browser = await chromium.launch({
  executablePath:
    process.env.QA_BROWSER_PATH ||
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
})
const results = [],
  contexts = [],
  errors = []
await mkdir('artifacts/ui', { recursive: true })
const fontCss = await readFile('artifacts/ui/worker-fonts.css', 'utf8').catch(
  () => ''
)
const button = (page, name) => page.getByRole('button', { name, exact: true })
const shown = async (locator) => {
  await locator.waitFor({ state: 'visible' })
  assert.ok(await locator.isVisible())
}
const nav = (page, name) =>
  page
    .getByRole('navigation', { name: 'Main navigation', exact: true })
    .getByRole('button', { name, exact: true })
    .click()

async function fixture(role = 'CUSTOMER', width = 1440) {
  const requests = []
  const worker = role === 'WORKER'
  const user = {
    id: 7,
    first_name: 'Ali',
    last_name: 'Raza',
    role_key: role,
    role_display_name: worker ? 'Service provider' : 'Customer',
    is_verified: true,
    is_active: true,
    [worker ? 'worker_profile_id' : 'customer_profile_id']: worker ? 11 : 3,
  }
  const categories = [
    { id: 2, service_name: 'Electrician', service_key: 'electrician' },
  ]
  const profile = {
    id: worker ? 11 : 3,
    user: 7,
    first_name: 'Ali',
    last_name: 'Raza',
    city: 'Lahore',
    address_line: 'Model Town',
    formatted_address: 'Model Town, Lahore',
    categories,
    bio: 'Experienced electrician',
    years_experience: 5,
    starting_price: '1500.00',
    cnic_number: '35202-1234567-2',
    is_verified_worker: true,
  }
  const context = await browser.newContext({
    viewport: { width, height: 1000 },
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  })
  contexts.push(context)
  await context.addInitScript(() => {
    localStorage.setItem('gw_access', 'chat-fixture-access')
    localStorage.setItem('gw_refresh', 'chat-fixture-refresh')
    localStorage.setItem('lang', 'en')
    localStorage.setItem('theme', 'light')
  })
  await context.route('**/*', async (route) => {
    const req = route.request(),
      url = new URL(req.url())
    if (url.origin === base) return route.continue()
    if (url.hostname === 'fonts.googleapis.com')
      return route.fulfill({ contentType: 'text/css', body: fontCss })
    if (url.hostname === 'fonts.gstatic.com')
      return route.fulfill({
        contentType: 'font/ttf',
        path: `artifacts/ui/fonts/${url.pathname.split('/').pop()}`,
      })
    if (url.hostname !== 'ghar-work-backend-develop.vercel.app')
      return route.abort()
    requests.push({ method: req.method(), path: url.pathname })
    const path = url.pathname.replace('/api/v1', '')
    const data =
      path === '/auth/me/'
        ? user
        : path.startsWith('/profiles/')
          ? profile
          : path === '/categories/'
            ? categories
            : []
    return route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify(
        path === '/'
          ? { status: 'healthy', database: { status: 'connected' } }
          : {
              success: true,
              data,
              pagination: {
                next: null,
                count: Array.isArray(data) ? data.length : 1,
              },
            }
      ),
    })
  })
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(`${base}/#messages`)
  if (role !== 'ADMIN')
    await shown(
      page.getByRole('heading', {
        name: 'Good work starts with a conversation.',
      })
    )
  return { page, context, requests }
}

async function check(name, run) {
  try {
    await run()
    results.push({ name, passed: true })
    console.log(`PASS ${name}`)
  } catch (error) {
    results.push({ name, passed: false, error: error.message })
    console.error(`FAIL ${name}: ${error.stack}`)
  }
}

try {
  const { page, requests } = await fixture()
  await check('Desktop chat, details and sample-state disclosure', async () => {
    await shown(page.getByText('Interactive preview', { exact: true }))
    await shown(
      page.getByRole('complementary', { name: 'Service details', exact: true })
    )
    await shown(button(page, 'Accept offer'))
    await page.screenshot({
      path: 'artifacts/ui/chat-customer-desktop.png',
      fullPage: true,
    })
  })
  await check(
    'Per-conversation messages, drafts and workspace navigation',
    async () => {
      const input = page.getByRole('textbox', { name: 'Message', exact: true })
      await input.fill('I can be home by 3 PM.')
      await input.press('Enter')
      await shown(
        page
          .getByRole('log')
          .getByText('I can be home by 3 PM.', { exact: true })
      )
      await input.fill('Draft just for Imran')
      await page
        .locator('.msg-conversation')
        .filter({ hasText: 'Ayesha Khan' })
        .click()
      assert.equal(await input.inputValue(), '')
      assert.equal(
        await page
          .getByRole('log')
          .getByText('I can be home by 3 PM.', { exact: true })
          .count(),
        0
      )
      await page
        .locator('.msg-conversation')
        .filter({ hasText: 'Imran Ali' })
        .click()
      assert.equal(await input.inputValue(), 'Draft just for Imran')
      await nav(page, 'Overview')
      await nav(page, 'Messages')
      assert.equal(await input.inputValue(), 'Draft just for Imran')
      await shown(
        page
          .getByRole('log')
          .getByText('I can be home by 3 PM.', { exact: true })
      )
      await input.fill('')
    }
  )
  await check('Inbox search, unread count and archive/unarchive', async () => {
    await page.getByLabel('Search conversations').fill('no match')
    await shown(page.getByRole('heading', { name: 'No conversations found' }))
    await button(page, 'Show all chats').click()
    await button(page, 'Unread 1').click()
    assert.equal(await page.locator('.msg-conversation').count(), 1)
    await page.locator('.msg-conversation').click()
    await shown(page.getByRole('heading', { name: 'All caught up' }))
    await button(page, 'Show all chats').click()
    await page
      .locator('.msg-conversation')
      .filter({ hasText: 'Imran Ali' })
      .click()
    await button(page, 'More conversation options').click()
    await button(page, 'Archive conversation').click()
    await button(page, 'Archived').click()
    await page
      .locator('.msg-conversation')
      .filter({ hasText: 'Imran Ali' })
      .click()
    await button(page, 'More conversation options').click()
    await button(page, 'Unarchive conversation').click()
    await button(page, 'All').click()
  })
  await check(
    'Counter-offer totals, pending ownership and acceptance',
    async () => {
      await button(page, 'Counter-offer').click()
      await page.getByLabel('Labour / service (Rs)').fill('1000')
      await page.getByLabel('Visit fee (Rs)').fill('250')
      await page
        .getByLabel('What is included?')
        .fill('Inspection and labour. Please confirm before replacing parts.')
      await shown(
        page.getByRole('dialog').getByText('Rs 1,250', { exact: true })
      )
      await page.screenshot({
        path: 'artifacts/ui/chat-fare-dialog.png',
        fullPage: true,
      })
      await button(page, 'Send offer').click()
      await shown(page.getByText('Awaiting response', { exact: true }))
      assert.equal(await button(page, 'Accept offer').count(), 0)
      await shown(page.getByText('Revised offer below', { exact: true }))
      const fresh = await fixture()
      await button(fresh.page, 'Accept offer').click()
      await shown(fresh.page.getByText('Fare agreed', { exact: true }))
      await shown(fresh.page.getByText('Agreed fare', { exact: true }))
      assert.equal(await button(fresh.page, 'Accept offer').count(), 0)
    }
  )
  await check(
    'Reply, multiline text, emoji and conversation search',
    async () => {
      await page
        .getByRole('log')
        .getByRole('button', { name: /^Reply to message:/ })
        .first()
        .click()
      const input = page.getByRole('textbox', { name: 'Message', exact: true })
      await input.fill('First line')
      await input.press('Shift+Enter')
      await input.press('A')
      await input.press('Enter')
      await shown(page.locator('.msg-bubble blockquote').last())
      await button(page, 'Choose emoji').click()
      await button(page, 'Thumbs up').click()
      assert.ok((await input.inputValue()).includes('\u{1F44D}'))
      await button(page, 'Send message').click()
      await button(page, 'More conversation options').click()
      await button(page, 'Search in conversation').click()
      await page
        .getByRole('textbox', { name: 'Search in conversation', exact: true })
        .fill('cannotmatch')
      await shown(page.getByRole('heading', { name: 'No matching messages' }))
      await button(page, 'Close search').click()
    }
  )
  await check(
    'Photo/document attachments, validation and URL lifetime',
    async () => {
      const fileInput = page.getByLabel('Attach a file', { exact: true })
      await fileInput.setInputFiles({
        name: 'notes.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('Service notes'),
      })
      await shown(page.getByText('notes.txt', { exact: true }))
      await button(page, 'Send message').click()
      const link = page
        .getByRole('log')
        .getByRole('link')
        .filter({ hasText: 'notes.txt' })
      const url = await link.getAttribute('href')
      assert.equal(
        await page.evaluate(async (url) => (await fetch(url)).text(), url),
        'Service notes'
      )
      await nav(page, 'Overview')
      await nav(page, 'Messages')
      assert.equal(
        await page.evaluate(async (url) => (await fetch(url)).text(), url),
        'Service notes'
      )
      await fileInput.setInputFiles('public/home-repair.webp')
      await button(page, 'Send message').click()
      await page.getByRole('log').locator('.msg-image-message').last().click()
      await shown(page.getByRole('dialog', { name: 'home-repair.webp' }))
      await button(page, 'Close dialog').click()
      await fileInput.setInputFiles({
        name: 'blocked.html',
        mimeType: 'text/html',
        buffer: Buffer.from('<script>bad</script>'),
      })
      await shown(
        page.getByText('Choose a JPG, PNG, WebP, GIF, PDF or text file.', {
          exact: true,
        })
      )
    }
  )
  await check(
    'Share a location and suggest a visit without booking writes',
    async () => {
      await button(page, 'Share location').click()
      await page.getByLabel('Area or address').fill('DHA Phase 5, Lahore')
      await page
        .getByRole('dialog')
        .getByRole('button', { name: 'Share location', exact: true })
        .click()
      await shown(
        page.getByRole('log').getByText('Shared location', { exact: true })
      )
      await button(page, 'Suggest a time').click()
      await page.getByLabel('Date *', { exact: true }).fill('2027-12-20')
      await page.getByLabel('Time *', { exact: true }).fill('15:30')
      await button(page, 'Share visit time').click()
      await shown(
        page.getByRole('log').getByText('SUGGESTED VISIT', { exact: true })
      )
      assert.ok(requests.every((request) => request.method === 'GET'))
    }
  )
  await check(
    'Audio/video call state, controls, ending and history',
    async () => {
      await button(page, 'Audio call').click()
      await shown(page.getByRole('dialog', { name: 'Audio call' }))
      await page.waitForFunction(() =>
        document.querySelector('.msg-call-status')?.textContent.includes('00:')
      )
      await button(page, 'Mute').click()
      assert.equal(
        await button(page, 'Unmute').getAttribute('aria-pressed'),
        'true'
      )
      await button(page, 'Speaker').click()
      assert.equal(
        await button(page, 'Speaker').getAttribute('aria-pressed'),
        'false'
      )
      await page.screenshot({
        path: 'artifacts/ui/chat-audio-call.png',
        fullPage: true,
      })
      await button(page, 'Camera on').click()
      await shown(page.getByRole('dialog', { name: 'Video call' }))
      await page.screenshot({
        path: 'artifacts/ui/chat-video-call.png',
        fullPage: true,
      })
      await button(page, 'End call').click()
      await shown(page.getByText('Call ended', { exact: true }))
      await button(page, 'Back to conversation').click()
      await button(page, 'Calls').click()
      assert.equal(await page.locator('.msg-history-row').count(), 4)
      await page.screenshot({
        path: 'artifacts/ui/chat-call-history.png',
        fullPage: true,
      })
      await button(page, 'Preview incoming call').click()
      await shown(button(page, 'Accept call'))
      await button(page, 'Decline').click()
      await shown(page.getByText('You declined this call.', { exact: true }))
      await button(page, 'Back to conversation').click()
      await button(page, 'Preview incoming call').click()
      await button(page, 'Accept call').click()
      await button(page, 'End call').click()
      await button(page, 'Back to conversation').click()
    }
  )
  await check('New conversation has a clean thread', async () => {
    await button(page, 'New conversation').click()
    await page.getByLabel('Search contacts').fill('Fatima')
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /Fatima Ali/ })
      .click()
    await shown(
      page.getByRole('heading', { name: 'Say hello. Get things started.' })
    )
    assert.equal(await page.locator('.msg-message').count(), 0)
  })
  await check(
    'Customer mobile list, thread, details and responsive widths',
    async () => {
      const mobile = await fixture('CUSTOMER', 390)
      await mobile.page.screenshot({
        path: 'artifacts/ui/chat-mobile-list.png',
        fullPage: true,
      })
      await mobile.page
        .locator('.msg-conversation')
        .filter({ hasText: 'Imran Ali' })
        .click()
      await shown(button(mobile.page, 'Back to chats'))
      await mobile.page.screenshot({
        path: 'artifacts/ui/chat-mobile-thread.png',
        fullPage: true,
      })
      for (const width of [320, 390, 768, 1024, 1440, 1920]) {
        await mobile.page.setViewportSize({ width, height: 900 })
        assert.equal(
          await mobile.page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth + 1
          ),
          false,
          `page overflow at ${width}`
        )
        assert.equal(
          await mobile.page
            .locator('.msg-thread')
            .evaluate((el) => el.scrollWidth > el.clientWidth + 1),
          false,
          `thread overflow at ${width}`
        )
      }
      await mobile.page.setViewportSize({ width: 390, height: 844 })
      await button(mobile.page, 'View conversation details').click()
      await shown(
        mobile.page.getByRole('complementary', {
          name: 'Service details',
          exact: true,
        })
      )
      await button(mobile.page, 'Close conversation details').click()
      await button(mobile.page, 'Video call').click()
      await mobile.page.screenshot({
        path: 'artifacts/ui/chat-mobile-video.png',
        fullPage: true,
      })
      await button(mobile.page, 'Close dialog').click()
      await button(mobile.page, 'Back to chats').click()
      await mobile.page.evaluate(() => { location.hash = 'settings' })
      await mobile.page.getByRole('radio', { name: 'Dark', exact: true }).check()
      await mobile.page.getByLabel('Language', { exact: true }).selectOption('ur')
      await mobile.page.evaluate(() => { location.hash = 'messages' })
      await mobile.page.locator('.msg-conversation').first().click()
      assert.equal(await mobile.page.locator('html').getAttribute('lang'), 'ur')
      assert.equal(
        await mobile.page.locator('html').getAttribute('data-theme'),
        'dark'
      )
      await mobile.page.screenshot({
        path: 'artifacts/ui/chat-urdu-dark-mobile.png',
        fullPage: true,
      })
      assert.equal(
        await mobile.page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1
        ),
        false
      )
    }
  )
  await check(
    'Provider contacts and quote flow; customer/admin role boundaries',
    async () => {
      const provider = await fixture('WORKER')
      await shown(
        provider.page.getByText('Service provider workspace', { exact: true })
      )
      await shown(
        provider.page
          .locator('.msg-peer-button')
          .getByText('Hassan Raza', { exact: true })
      )
      await provider.page.screenshot({
        path: 'artifacts/ui/chat-provider-desktop.png',
        fullPage: true,
      })
      await provider.page
        .locator('.msg-quick-actions')
        .getByRole('button', { name: 'Send a quote', exact: true })
        .click()
      await provider.page.getByLabel('Labour / service (Rs)').fill('2000')
      await button(provider.page, 'Send offer').click()
      await shown(provider.page.getByText('Awaiting response', { exact: true }))
      const admin = await fixture('ADMIN')
      await shown(
        admin.page.getByRole('heading', { name: 'Welcome home, Ali.' })
      )
      assert.equal(await admin.page.locator('.msg-page').count(), 0)
      assert.equal(
        await admin.page
          .getByRole('navigation', { name: 'Main navigation', exact: true })
          .getByRole('button', { name: 'Messages', exact: true })
          .count(),
        0
      )
      assert.ok(provider.requests.every((request) => request.method === 'GET'))
    }
  )
  await check('No browser errors or chat backend requests', async () => {
    assert.deepEqual(errors, [])
    assert.ok(
      requests.every((request) => !/chat|messages|calls/.test(request.path))
    )
  })
} finally {
  for (const context of contexts) await context.close()
  await browser.close()
  await writeFile(
    'artifacts/ui/chat-browser-results.json',
    JSON.stringify(
      { testedAt: new Date().toISOString(), mocked: true, results },
      null,
      2
    )
  )
}
assert.ok(
  results.every((result) => result.passed),
  'Chat browser checks failed'
)
