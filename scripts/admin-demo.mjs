import { spawn } from 'node:child_process'
import { mkdir, readFile, rm } from 'node:fs/promises'
import { resolve } from 'node:path'

const site = 'http://localhost:5173'
const api = 'http://127.0.0.1:5189'
const python = resolve(process.env.CHAT_TEST_PYTHON || 'artifacts/muvlk/venv/Scripts/python.exe')
const folder = resolve('artifacts/admin/demo')
const saved = Object.fromEntries(
  (await readFile('.env', 'utf8').catch(() => ''))
    .split(/\r?\n/)
    .map((line) => line.match(/^(ADMIN_USERNAME|ADMIN_PASSWORD)=(.*)$/))
    .filter(Boolean)
    .map((match) => [match[1], match[2].trim()])
)
if (!saved.ADMIN_USERNAME || !saved.ADMIN_PASSWORD)
  throw new Error('Add ADMIN_USERNAME and ADMIN_PASSWORD to .env first.')
const env = {
  ...process.env,
  ...saved,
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
const seed = start(python, ['scripts/seed-admin-test.py', `${folder}/sessions.json`], process.cwd(), () => {})
if ((await new Promise((done) => seed.on('exit', done))) !== 0) throw new Error('Could not create the demo database.')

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
Admin demo is starting (isolated demo database, nothing real is touched).

  Admin panel:  ${site}/admin
  Username:     ${saved.ADMIN_USERNAME}
  Password:     the ADMIN_PASSWORD value in .env

  Main app:     ${site}   (customer phone 0300 0000002, OTP is printed here)

Press Ctrl+C to stop.
`)
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
