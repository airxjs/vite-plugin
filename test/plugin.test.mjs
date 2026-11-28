import test from 'node:test'
import assert from 'node:assert/strict'

import { VitePluginAirx, default as defaultExport } from '../output/index.js'

test('默认调用：插件元信息正确', () => {
  const plugin = VitePluginAirx()

  assert.equal(plugin.name, 'airx')
  assert.equal(plugin.enforce, 'pre')
  assert.equal(typeof plugin.config, 'function')
})

test('automatic 模式：默认注入 jsx 与 jsxImportSource', () => {
  const plugin = VitePluginAirx()
  const result = plugin.config({})

  assert.equal(result.esbuild.jsx, 'automatic')
  assert.equal(result.esbuild.jsxImportSource, 'airx')
})

test('automatic 模式：支持自定义 importSource', () => {
  const plugin = VitePluginAirx({ importSource: 'my-airx-runtime' })
  const result = plugin.config({})

  assert.equal(result.esbuild.jsx, 'automatic')
  assert.equal(result.esbuild.jsxImportSource, 'my-airx-runtime')
})

test('classic 模式：注入 transform 与 createElement 工厂', () => {
  const plugin = VitePluginAirx({ runtime: 'classic' })
  const result = plugin.config({})

  assert.equal(result.esbuild.jsx, 'transform')
  assert.equal(result.esbuild.jsxFactory, '__airx__.createElement')
  assert.equal(result.esbuild.jsxFragment, '__airx__.Fragment')
  assert.equal(result.esbuild.jsxInject, "import * as __airx__ from 'airx'")
})

test('已有 esbuild 配置被透传', () => {
  const plugin = VitePluginAirx()
  const result = plugin.config({ esbuild: { minify: true, target: 'es2020' } })

  assert.equal(result.esbuild.minify, true)
  assert.equal(result.esbuild.target, 'es2020')
  assert.equal(result.esbuild.jsx, 'automatic')
  assert.equal(result.esbuild.jsxImportSource, 'airx')
})

test('不就地修改输入 config，且返回新引用', () => {
  const plugin = VitePluginAirx()
  const esbuild = { minify: true }
  const input = { esbuild }
  const result = plugin.config(input)

  assert.equal(Object.prototype.hasOwnProperty.call(input.esbuild, 'jsx'), false)
  assert.notEqual(result, input)
  assert.notEqual(result.esbuild, input.esbuild)
  assert.notEqual(result.esbuild, esbuild)
})

test('config.esbuild 为 undefined 时不抛错', () => {
  const plugin = VitePluginAirx()

  assert.doesNotThrow(() => plugin.config({}))
  const result = plugin.config({ esbuild: undefined })
  assert.equal(result.esbuild.jsx, 'automatic')
})

test('config.esbuild 为字符串等非对象值时降级处理且不抛错', () => {
  const plugin = VitePluginAirx()

  const result = plugin.config({ esbuild: 'esbuild' })

  assert.equal(typeof result.esbuild, 'object')
  assert.equal(result.esbuild.jsx, 'automatic')
  assert.equal(result.esbuild.jsxImportSource, 'airx')
})

test('default 导出与命名导出为同一个函数', () => {
  assert.equal(typeof defaultExport, 'function')
  assert.equal(defaultExport, VitePluginAirx)
})
