import { spawn } from 'node:child_process'
import { mkdir, readFile, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

const site = 'http://localhost:5173'
const api = 'http://127.0.0.1:5189'
const localPython = 'artifacts/muvlk/venv/Scripts/python.exe'
const python = resolve(process.env.CHAT_TEST_PYTHON || (existsSync(localPython) ? localPython : `../${localPython}`))
const folder = resolve('artifacts/market/demo')
const env = {
  ...process.env,
  PYTHONUNBUFFERED: '1',
  CHAT_TEST_DATABASE: `${folder}/demo.sqlite3`,
  CHAT_TEST_ORIGIN: site,
  DJANGO_SETTINGS_MODULE: 'config.chat_test_settings',
  SMS_DEV_MODE: 'True',
  VITE_API_BASE_URL: api,
}
const children = []

function start(command, args, cwd, onLine) {
  const child = spawn(command, args, { cwd, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
  for (const stream of [child.stdout, child.stderr])
    stream.on('data', (data) => String(data).split(/\r?\n/).filter(Boolean).forEach(onLine))
  children.push(child)
  return child
}

function stop() {
  for (const child of children) if (child.exitCode === null) child.kill()
  process.exit()
}

await rm(folder, { recursive: true, force: true })
await mkdir(folder, { recursive: true })
const seed = start(python, ['scripts/seed-market-test.py', `${folder}/sessions.json`], process.cwd(), () => {})
if ((await new Promise((done) => seed.on('exit', done))) !== 0) throw new Error('Could not create the demo database.')
const sessions = JSON.parse(await readFile(`${folder}/sessions.json`, 'utf8'))
const local = (account) => account.phone.replace('+92', '0')

start(
  python,
  ['manage.py', 'runserver', '127.0.0.1:5189', '--noreload', '--settings=config.chat_test_settings'],
  resolve('integration/backend'),
  (line) => {
    const code = line.match(/\[DEV\] SMS -> (\S+): (.*)/)
    if (code) console.log(`\n  OTP for ${code[1]}: ${code[2]}\n`)
  }
)
start(process.execPath, ['node_modules/vite/bin/vite.js'], process.cwd(), () => {})

console.log(`
GharWork demo is starting (isolated demo database, nothing real is touched).

  Open:      ${site}
  Customer:  ${local(sessions.customer)}   (Ayesha)
  Worker:    ${local(sessions.worker)}   (Bilal, verified)
  Worker:    ${local(sessions.unverified)}   (Usman, not verified)

  Sign in with a phone number above. The OTP is printed here.

Press Ctrl+C to stop.
`)
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
