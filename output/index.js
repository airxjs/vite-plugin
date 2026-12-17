import { version as viteVersion } from 'vite';
function usesOxcTransformer(version) {
    const major = Number.parseInt(version.split('.')[0] ?? '', 10);
    return Number.isFinite(major) && major >= 8;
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
export function VitePluginAirx(options = {}) {
    const runtime = options.runtime ?? 'automatic';
    const importSource = options.importSource ?? 'airx';
    return {
        name: 'airx',
        enforce: 'pre',
        config(config) {
            const currentViteVersion = this?.meta?.viteVersion ?? viteVersion;
            if (usesOxcTransformer(currentViteVersion)) {
                const currentOxc = typeof config.oxc === 'object' && config.oxc != null
                    ? config.oxc
                    : {};
                const currentJsx = typeof currentOxc.jsx === 'object' && currentOxc.jsx != null
                    ? currentOxc.jsx
                    : {};
                const nextOxc = runtime === 'automatic'
                    ? {
                        ...currentOxc,
                        jsx: {
                            ...currentJsx,
                            runtime: 'automatic',
                            importSource
                        }
                    }
                    : {
                        ...currentOxc,
                        jsx: {
                            ...currentJsx,
                            runtime: 'classic',
                            pragma: '__airx__.createElement',
                            pragmaFrag: '__airx__.Fragment'
                        },
                        jsxInject: "import * as __airx__ from 'airx'"
                    };
                return {
                    ...config,
                    oxc: nextOxc
                };
            }
            const currentEsbuild = typeof config.esbuild === 'object' && config.esbuild != null
                ? config.esbuild
                : {};
            const nextEsbuild = runtime === 'automatic'
                ? {
                    ...currentEsbuild,
                    jsx: 'automatic',
                    jsxImportSource: importSource
                }
                : {
                    ...currentEsbuild,
                    jsx: 'transform',
                    jsxFragment: '__airx__.Fragment',
                    jsxFactory: '__airx__.createElement',
                    jsxInject: "import * as __airx__ from 'airx'"
                };
            return {
                ...config,
                esbuild: nextEsbuild
            };
        },
    };
}
export default VitePluginAirx;
//# sourceMappingURL=index.js.map