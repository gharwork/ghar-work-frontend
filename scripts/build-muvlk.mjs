import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

// Build the authorized private source without changing that checkout.
const source = resolve(process.env.MUVLK_SOURCE || 'artifacts/muvlk/source')
const dependencies = resolve(process.env.MUVLK_DEPENDENCIES || 'D:/Chatting Website/packages/sdk/node_modules')
const { build } = await import(pathToFileURL(join(dependencies, 'esbuild/lib/main.js')))
const output = resolve('public/vendor/muvlk')
await mkdir(output, { recursive: true })
for (const [entry, name] of [['index.ts', 'browser.js'], ['mediaWorker.ts', 'media-worker.js']]) {
  await build({ absWorkingDir: source, entryPoints: ['packages/sdk/src/' + entry],
    outfile: join(output, name), bundle: true, format: 'esm', platform: 'browser',
    target: 'es2022', minify: true, legalComments: 'eof', nodePaths: [dependencies, resolve('D:/Chatting Website/node_modules')] })
}
const files = {}
for (const name of ['browser.js', 'media-worker.js']) files[name] = createHash('sha256').update(await readFile(join(output, name))).digest('hex')
await writeFile(join(output, 'manifest.json'), JSON.stringify({
  repository: 'https://github.com/ItSheikhSalman/aethera-chat',
  revision: process.env.MUVLK_REVISION || '99e417448366de0002fec5b2ebd747fb21a5ad9b', sdk: '0.2.0', files,
}, null, 2) + '\n')
console.log('Built pinned Muvlk browser module and adjacent encrypted media worker.')
