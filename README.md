# vite-plugin-airx

Vite 插件，用于将 Airx JSX 转换接入 Vite 项目。
默认使用 automatic JSX runtime（`airx/jsx-runtime`）。

## 安装

```bash
npm install vite-plugin-airx
```

## 快速开始

### 1. 安装依赖

```bash
npm install airx vite-plugin-airx
```

### 2. 配置 vite.config.ts

```typescript
import { defineConfig } from 'vite'
import airx from 'vite-plugin-airx'

export default defineConfig({
  plugins: [airx()]
})
```

### 3. 编写组件

```tsx
import * as airx from 'airx'

function App() {
  return () => airx.createElement('div', null, 'Hello Airx!')
}

airx.createApp(airx.createElement(App)).mount(
  document.getElementById('root')!
)
```

## 工作原理

插件通过 Vite `config` 钩子注入 JSX 转换配置：

- **Vite 8+**：自动使用 Oxc 配置（`oxc.jsx`），不再触发 `esbuild` 配置弃用警告。
- **Vite 5–7**：继续使用 `esbuild` 配置，保持向后兼容。

automatic 模式默认值：

| 模式 | 配置 | 值 |
|------|------|----|
| Vite 8+ | `oxc.jsx` | `{ runtime: 'automatic', importSource: 'airx' }` |
| Vite 5–7 | `esbuild.jsx` | `'automatic'` |
| Vite 5–7 | `esbuild.jsxImportSource` | `'airx'` |

如果你需要兼容旧项目，也可以切回 classic 模式：

```typescript
import { defineConfig } from 'vite'
import airx from 'vite-plugin-airx'

export default defineConfig({
  plugins: [
    airx({
      runtime: 'classic'
    })
  ]
})
```

## Vite 版本支持

| 版本 | 支持状态 | 说明 |
|------|---------|------|
| Vite 5.x | ✅ 官方支持 | peerDependency 明确声明 |
| Vite 6.x | ✅ 官方支持 | peerDependency 明确声明 |
| Vite 7.x | ✅ 官方支持 | peerDependency 明确声明 |
| Vite 8.x | ✅ 官方支持 | 自动切换到 Oxc / Rolldown 原生配置 |

> 说明：Vite 8 使用 Rolldown 与 Oxc 作为默认构建和转换链路。插件会根据 Vite 主版本自动选择 `oxc` 或 `esbuild` 配置。

## 示例

见 `examples/minimal/` 目录，包含完整的最小可运行示例。

## 测试

插件使用 Node 内置 test runner，不增加运行时依赖：

```bash
npm test
```

测试覆盖 Vite 8 的 Oxc 自动/经典 JSX 转换、Vite 5–7 的 esbuild 回退配置，以及真实 Vite 构建产物。

## 配置参考

### 可选配置

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `runtime` | `'automatic' \| 'classic'` | `'automatic'` | 选择 JSX 运行时模式 |
| `importSource` | `string` | `'airx'` | automatic 模式下的导入源 |

classic 模式使用固定注入（Vite 8+ 对应 Oxc `pragma` / `pragmaFrag`，Vite 5–7 对应 esbuild `jsxFactory` / `jsxFragment`）：

- `jsxFactory`: `__airx__.createElement`
- `jsxFragment`: `__airx__.Fragment`
- `jsxInject`: `import * as __airx__ from 'airx'`

## 版本兼容

### v0.10.x（当前）

- 对齐 `airx@0.10.0`，同时保留 `airx@0.7.x` 兼容范围
- 支持 Vite 5.x / 6.x / 7.x / 8.x
- Vite 8+ 自动启用 Oxc 配置
- 完整的单元测试、集成构建测试和统一发布流程

### v1.0.0（计划中）

- 移除 Vite 5.x 支持
- 稳定 API
- 完整的文档和示例

## 系统限制

- 插件依赖 `airx` 包导出 `Fragment` 和 `createElement`
- 暂不支持 SSR 场景
- 不与其他 JSX 插件（如 `@vitejs/plugin-react`）同时使用

## 升级指南

### 从 v0.1.x 升级到 v0.2.x

v0.2.x 保持向后兼容，升级步骤：

```bash
npm install vite-plugin-airx@latest
```

## 相关文档

- [Vite 支持策略](./.projitive/designs/vite-support-policy.md)
- [发布验证基线](./.projitive/designs/release-verification-baseline.md)
