import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { resolve } from 'node:path'

const site = 'http://localhost:5173'
const api = 'http://127.0.0.1:8000'
const backend = resolve(process.env.GHARWORK_BACKEND_ROOT || 'ghar-work-backend')
const python = resolve(process.env.CHAT_TEST_PYTHON || 'artifacts/muvlk/venv/Scripts/python.exe')
const env = {
  ...process.env,
  PYTHONUNBUFFERED: '1',
  DJANGO_SECRET_KEY: process.env.DJANGO_SECRET_KEY || randomBytes(48).toString('base64url'),
  VITE_API_BASE_URL: api,
}
const children = []

function start(command, args, cwd) {
  const child = spawn(command, args, { cwd, env, windowsHide: true, stdio: ['ignore', 'inherit', 'inherit'] })
  children.push(child)
  child.on('exit', (code) => {
    if (code) console.error(`A server stopped unexpectedly (exit ${code}).`)
  })
}

function stop() {
  for (const child of children) if (child.exitCode === null) child.kill()
  process.exit()
}

start(python, ['manage.py', 'runserver', '127.0.0.1:8000', '--noreload'], backend)
start(process.execPath, ['node_modules/vite/bin/vite.js'], process.cwd())

console.log(`
Admin panel on LIVE data (the database configured in .env). Every change is real.

  Admin panel:  ${site}/admin
  Sign in with the administrator username and password.

Press Ctrl+C to stop.
`)
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
