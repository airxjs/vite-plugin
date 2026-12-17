import { version as viteVersion, type Plugin, type UserConfig } from 'vite'

export interface AirxPluginOptions {
  /**
   * JSX 运行时模式。
   * - automatic: 走 jsx-runtime / jsx-dev-runtime（推荐）
   * - classic: 走 createElement + Fragment 注入（兼容旧项目）
   */
  runtime?: 'automatic' | 'classic'

  /**
   * automatic 模式下的导入源，对应 oxc 的 jsx.importSource 或 esbuild 的 jsxImportSource。
   * 默认值: airx
   */
  importSource?: string
}

function usesOxcTransformer(version: string): boolean {
  const major = Number.parseInt(version.split('.')[0] ?? '', 10)
  return Number.isFinite(major) && major >= 8
}

/**
 * 创建 Airx 的 Vite 插件。
 *
 * 插件默认启用 automatic JSX 运行时（jsxImportSource: airx），
 * 同时支持 classic 模式向后兼容。Vite 8 及以上使用 oxc 配置，
 * 旧版 Vite 继续使用 esbuild 配置。
 *
 * @returns Vite 插件对象。
 *
 * @example
 * import { defineConfig } from 'vite'
 * import airx from 'vite-plugin-airx'
 *
 * export default defineConfig({
 *   plugins: [airx()]
 * })
 */
export function VitePluginAirx(options: AirxPluginOptions = {}): Plugin {
  const runtime = options.runtime ?? 'automatic'
  const importSource = options.importSource ?? 'airx'

  return {
    name: 'airx',
    enforce: 'pre' as const,
    config(config: UserConfig) {
      const currentViteVersion = this?.meta?.viteVersion ?? viteVersion

      if (usesOxcTransformer(currentViteVersion)) {
        const currentOxc = typeof config.oxc === 'object' && config.oxc != null
          ? config.oxc
          : {}
        const currentJsx = typeof currentOxc.jsx === 'object' && currentOxc.jsx != null
          ? currentOxc.jsx
          : {}

        const nextOxc = runtime === 'automatic'
          ? {
            ...currentOxc,
            jsx: {
              ...currentJsx,
              runtime: 'automatic' as const,
              importSource
            }
          }
          : {
            ...currentOxc,
            jsx: {
              ...currentJsx,
              runtime: 'classic' as const,
              pragma: '__airx__.createElement',
              pragmaFrag: '__airx__.Fragment'
            },
            jsxInject: "import * as __airx__ from 'airx'"
          }

        return {
          ...config,
          oxc: nextOxc
        }
      }

      const currentEsbuild = typeof config.esbuild === 'object' && config.esbuild != null
        ? config.esbuild
        : {}

      const nextEsbuild = runtime === 'automatic'
        ? {
          ...currentEsbuild,
          jsx: 'automatic' as const,
          jsxImportSource: importSource
        }
        : {
          ...currentEsbuild,
          jsx: 'transform' as const,
          jsxFragment: '__airx__.Fragment' as const,
          jsxFactory: '__airx__.createElement' as const,
          jsxInject: "import * as __airx__ from 'airx'"
        }

      return {
        ...config,
        esbuild: nextEsbuild
      }
    },
  }
}

export default VitePluginAirx
