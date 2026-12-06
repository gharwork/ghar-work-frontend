import { existsSync } from 'node:fs'
import { cp, copyFile, mkdir, access } from 'node:fs/promises'
import { resolve, join, basename, extname } from 'node:path'

// Production backend source belongs to its own repository. This is a test mirror.
const source = resolve(process.env.GHARWORK_BACKEND_ROOT || (existsSync('ghar-work-backend') ? 'ghar-work-backend' : '../ghar-work-backend'))
const target = resolve('integration/backend')
if (source === target) throw new Error('GHARWORK_BACKEND_ROOT must point to the separate backend checkout.')
await access(join(source, 'apps/chat/models.py'))
await access(join(source, 'apps/accounts/test_onboarding.py'))
await mkdir(target, { recursive: true })
for (const directory of ['apps', 'config']) {
  await cp(join(source, directory), join(target, directory), {
    recursive: true,
    filter: path => basename(path) !== '__pycache__' && (!extname(path) || extname(path) === '.py'),
  })
}
for (const file of ['manage.py', 'requirements.txt']) await copyFile(join(source, file), join(target, file))
await copyFile('scripts/backend-test-settings.py', join(target, 'config/chat_test_settings.py'))
console.log('Prepared ignored backend test mirror from ' + source)
