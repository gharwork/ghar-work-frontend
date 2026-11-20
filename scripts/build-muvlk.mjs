import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

// Build the authorized private source without changing that checkout.
const source = resolve(process.env.MUVLK_SOURCE || '../MuvlkSecrets/muvlk-call-ui')
const dependencies = resolve(process.env.MUVLK_DEPENDENCIES || join(source, 'packages/sdk/node_modules'))
const revision = process.env.MUVLK_REVISION || (await promisify(execFile)('git', ['rev-parse', 'HEAD'], { cwd: source, windowsHide: true })).stdout.trim()
const version = JSON.parse(await readFile(join(source, 'packages/sdk/package.json'), 'utf8')).version
const { build } = await import(pathToFileURL(join(dependencies, 'esbuild/lib/main.js')))
const output = resolve('public/vendor/muvlk')
await mkdir(output, { recursive: true })
for (const [entry, name] of [['index.ts', 'browser.js'], ['mediaWorker.ts', 'media-worker.js']]) {
  await build({ absWorkingDir: source, entryPoints: ['packages/sdk/src/' + entry],
    outfile: join(output, name), bundle: true, format: 'esm', platform: 'browser',
    target: 'es2022', minify: true, legalComments: 'eof', nodePaths: [dependencies, join(source, 'node_modules')] })
}
const files = {}
for (const name of ['browser.js', 'media-worker.js']) files[name] = createHash('sha256').update(await readFile(join(output, name))).digest('hex')
await writeFile(join(output, 'manifest.json'), JSON.stringify({
  repository: 'https://github.com/ItSheikhSalman/aethera-chat',
  revision, sdk: version, files,
}, null, 2) + '\n')
console.log('Built pinned Muvlk browser module and adjacent encrypted media worker.')
