import test from 'node:test'
import assert from 'node:assert/strict'

import { VitePluginAirx, default as defaultExport } from '../output/index.js'

function resolveConfig(plugin, config, viteVersion = '8.4.4') {
  assert.equal(typeof plugin.config, 'function')
  return plugin.config.call({ meta: { viteVersion } }, config)
}

test('默认调用：插件元信息正确', () => {
  const plugin = VitePluginAirx()

  assert.equal(plugin.name, 'airx')
  assert.equal(plugin.enforce, 'pre')
  assert.equal(typeof plugin.config, 'function')
})

test('Vite 8 automatic 模式：使用 oxc 配置', () => {
  const plugin = VitePluginAirx()
  const result = resolveConfig(plugin, {})

  assert.equal(result.esbuild, undefined)
  assert.equal(result.oxc.jsx.runtime, 'automatic')
  assert.equal(result.oxc.jsx.importSource, 'airx')
})

test('Vite 8 automatic 模式：支持自定义 importSource', () => {
  const plugin = VitePluginAirx({ importSource: 'my-airx-runtime' })
  const result = resolveConfig(plugin, {})

  assert.equal(result.oxc.jsx.runtime, 'automatic')
  assert.equal(result.oxc.jsx.importSource, 'my-airx-runtime')
})

test('Vite 8 classic 模式：配置 oxc pragma 与注入', () => {
  const plugin = VitePluginAirx({ runtime: 'classic' })
  const result = resolveConfig(plugin, {})

  assert.equal(result.oxc.jsx.runtime, 'classic')
  assert.equal(result.oxc.jsx.pragma, '__airx__.createElement')
  assert.equal(result.oxc.jsx.pragmaFrag, '__airx__.Fragment')
  assert.equal(result.oxc.jsxInject, "import * as __airx__ from 'airx'")
})

test('Vite 8：保留已有 oxc 与 jsx 配置', () => {
  const plugin = VitePluginAirx()
  const result = resolveConfig(plugin, {
    oxc: {
      target: 'es2020',
      jsx: { development: true }
    }
  })

  assert.equal(result.oxc.target, 'es2020')
  assert.equal(result.oxc.jsx.development, true)
  assert.equal(result.oxc.jsx.runtime, 'automatic')
  assert.equal(result.oxc.jsx.importSource, 'airx')
})

test('Vite 7 automatic 模式：继续使用 esbuild 配置', () => {
  const plugin = VitePluginAirx()
  const result = resolveConfig(plugin, {}, '7.3.1')

  assert.equal(result.oxc, undefined)
  assert.equal(result.esbuild.jsx, 'automatic')
  assert.equal(result.esbuild.jsxImportSource, 'airx')
})

test('Vite 7 classic 模式：继续使用 esbuild 字段', () => {
  const plugin = VitePluginAirx({ runtime: 'classic' })
  const result = resolveConfig(plugin, {}, '7.3.1')

  assert.equal(result.oxc, undefined)
  assert.equal(result.esbuild.jsx, 'transform')
  assert.equal(result.esbuild.jsxFactory, '__airx__.createElement')
  assert.equal(result.esbuild.jsxFragment, '__airx__.Fragment')
  assert.equal(result.esbuild.jsxInject, "import * as __airx__ from 'airx'")
})

test('Vite 7：已有 esbuild 配置被透传', () => {
  const plugin = VitePluginAirx()
  const result = resolveConfig(plugin, {
    esbuild: { minify: true, target: 'es2020' }
  }, '7.3.1')

  assert.equal(result.esbuild.minify, true)
  assert.equal(result.esbuild.target, 'es2020')
  assert.equal(result.esbuild.jsx, 'automatic')
  assert.equal(result.esbuild.jsxImportSource, 'airx')
})

test('不就地修改输入 config，且返回新引用', () => {
  const plugin = VitePluginAirx()

  const oxc = { target: 'es2020', jsx: { development: true } }
  const inputVite8 = { oxc }
  const resultVite8 = resolveConfig(plugin, inputVite8)
  assert.equal(Object.prototype.hasOwnProperty.call(oxc, 'jsxInject'), false)
  assert.notEqual(resultVite8, inputVite8)
  assert.notEqual(resultVite8.oxc, inputVite8.oxc)
  assert.notEqual(resultVite8.oxc.jsx, oxc.jsx)

  const esbuild = { minify: true }
  const inputVite7 = { esbuild }
  const resultVite7 = resolveConfig(plugin, inputVite7, '7.3.1')
  assert.equal(Object.prototype.hasOwnProperty.call(esbuild, 'jsx'), false)
  assert.notEqual(resultVite7, inputVite7)
  assert.notEqual(resultVite7.esbuild, inputVite7.esbuild)
})

test('Vite 8：oxc 缺失、false 或非对象时正常初始化', () => {
  const plugin = VitePluginAirx()

  for (const oxc of [undefined, false, 'oxc']) {
    const result = resolveConfig(plugin, { oxc })
    assert.equal(typeof result.oxc, 'object')
    assert.equal(result.oxc.jsx.runtime, 'automatic')
    assert.equal(result.oxc.jsx.importSource, 'airx')
  }
})

test('Vite 7：esbuild 缺失、undefined 或非对象时正常初始化', () => {
  const plugin = VitePluginAirx()

  for (const esbuild of [undefined, 'esbuild']) {
    const result = resolveConfig(plugin, { esbuild }, '7.3.1')
    assert.equal(typeof result.esbuild, 'object')
    assert.equal(result.esbuild.jsx, 'automatic')
  }
})

test('default 导出与命名导出为同一个函数', () => {
  assert.equal(typeof defaultExport, 'function')
  assert.equal(defaultExport, VitePluginAirx)
})
