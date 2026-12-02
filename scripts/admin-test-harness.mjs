import { spawn } from 'node:child_process'
import { mkdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const base = 'http://127.0.0.1:5188'
export const api = 'http://127.0.0.1:5191'
export const credentials = { username: 'admin', password: 'Synthetic-admin-2026' }
const python = resolve(process.env.CHAT_TEST_PYTHON || 'artifacts/muvlk/venv/Scripts/python.exe')
const children = []
let logs = ''

export const serverLogs = () => logs

function start(command, args, env, cwd = process.cwd()) {
  const child = spawn(command, args, { cwd, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
  for (const stream of [child.stdout, child.stderr])
    stream.on('data', (data) => { logs = (logs + data.toString()).slice(-20000) })
  children.push(child)
  return child
}

async function waitFor(url) {
  for (let attempt = 0; attempt < 150; attempt++) {
    try { if ((await fetch(url)).ok) return } catch {}
    await new Promise((done) => setTimeout(done, 200))
  }
  throw new Error(`Local server did not start: ${url}\n${logs}`)
}

export async function startStack({ seed: seedScript = 'scripts/seed-admin-test.py', folder = 'admin' } = {}) {
  const output = resolve(`artifacts/${folder}/run-${Date.now()}`)
  await mkdir(output, { recursive: true })
  const env = {
    ...process.env,
    PYTHONUNBUFFERED: '1',
    CHAT_TEST_DATABASE: `${output}/test.sqlite3`,
    CHAT_TEST_ORIGIN: base,
    DJANGO_SETTINGS_MODULE: 'config.chat_test_settings',
    VITE_API_BASE_URL: api,
    ADMIN_USERNAME: credentials.username,
    ADMIN_PASSWORD: credentials.password,
  }
  const seed = start(python, [seedScript, `${output}/sessions.json`], env)
  if ((await new Promise((done) => seed.on('exit', done))) !== 0) throw new Error(`Seeding failed\n${logs}`)
  const site = resolve(output, 'site')
  const vite = 'node_modules/vite/bin/vite.js'
  const build = start(process.execPath, [vite, 'build', '--outDir', site], env)
  if ((await new Promise(done => build.on('exit', done))) !== 0) throw new Error(`Build failed\n${logs}`)
  start(python, ['manage.py', 'runserver', '127.0.0.1:5191', '--noreload', '--settings=config.chat_test_settings'], env, resolve('integration/backend'))
  start(process.execPath, [vite, 'preview', '--outDir', site, '--host', '127.0.0.1', '--port', '5188', '--strictPort'], env)
  await Promise.all([waitFor(`${api}/`), waitFor(`${base}/`)])
  return { output, sessions: JSON.parse(await readFile(`${output}/sessions.json`, 'utf8')) }
}

export function stopStack() {
  for (const child of children) if (child.exitCode === null) child.kill()
}

export async function launchBrowser() {
  const module = resolve(process.env.QA_PLAYWRIGHT_MODULE || 'node_modules/playwright-core/index.mjs')
  const { chromium } = await import(pathToFileURL(module))
  return chromium.launch({
    executablePath: process.env.QA_BROWSER_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true,
  })
}

export async function openAs(browser, account, path, errors, viewport = { width: 1440, height: 1000 }) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' })
  await context.route(/^https?:\/\//, route => [base, api].includes(new URL(route.request().url()).origin) ? route.continue() : route.abort())
  await context.addInitScript(({ account, base }) => {
    if (!account || location.origin !== base || sessionStorage.getItem('synthetic-installed')) return
    localStorage.setItem('gw_access', account.access)
    localStorage.setItem('gw_refresh', account.refresh)
    if (account.profile) localStorage.setItem(`gw_profile_${account.id}_${account.role}`, String(account.profile))
    sessionStorage.setItem('synthetic-installed', '1')
  }, { account, base })
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(new URL(path, base + '/').href, { waitUntil: 'domcontentloaded', timeout: 90000 })
  return page
}

export async function apiGet(path, account) {
  const response = await fetch(`${api}/api/v1${path}`, {
    headers: { Authorization: `Bearer ${account.access}`, Origin: base },
  })
  return { status: response.status, body: await response.json().catch(() => null) }
}
