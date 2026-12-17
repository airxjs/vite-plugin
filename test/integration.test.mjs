import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { build } from 'vite'
import { VitePluginAirx } from '../output/index.js'

async function buildFixture(runtime) {
  const cacheRoot = path.join(process.cwd(), 'node_modules', '.cache')
  await mkdir(cacheRoot, { recursive: true })
  const root = await mkdtemp(path.join(cacheRoot, 'vite-plugin-airx-'))

  try {
    await mkdir(path.join(root, 'src'), { recursive: true })
    await writeFile(
      path.join(root, 'index.html'),
      '<div id="root"></div><script type="module" src="/src/main.tsx"></script>',
    )
    await writeFile(
      path.join(root, 'src/main.tsx'),
      [
        "import * as airx from 'airx'",
        '',
        'export function App() {',
        "  return () => <main><h1>Hello Airx</h1><p>{'ready'}</p></main>",
        '}',
        '',
        'void airx.createElement(App)',
        '',
      ].join('\n'),
    )

    await build({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [VitePluginAirx({ runtime })],
      build: {
        outDir: 'dist',
        emptyOutDir: true,
        minify: false,
      },
    })

    const assetsDir = path.join(root, 'dist', 'assets')
    const assets = await readdir(assetsDir)
    const jsFiles = assets.filter((file) => file.endsWith('.js'))
    assert.ok(jsFiles.length > 0, 'expected Vite to emit a JavaScript bundle')

    const bundle = await Promise.all(
      jsFiles.map((file) => readFile(path.join(assetsDir, file), 'utf8')),
    )
    return bundle.join('\n')
  } finally {
    await rm(root, { recursive: true, force: true })
  }
}

test('Vite 8 automatic 模式：完整构建产物可编译 JSX', async () => {
  const bundle = await buildFixture('automatic')

  assert.doesNotMatch(bundle, /<h1>Hello Airx<\/h1>/)
  assert.match(bundle, /Hello Airx/)
})

test('Vite 8 classic 模式：完整构建产物注入 Airx 工厂', async () => {
  const bundle = await buildFixture('classic')

  assert.doesNotMatch(bundle, /<h1>Hello Airx<\/h1>/)
  assert.doesNotMatch(bundle, /airx\/jsx-runtime/)
  assert.match(bundle, /createElement\("main"/)
  assert.match(bundle, /Hello Airx/)
})
