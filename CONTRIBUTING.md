# Contributing to MuUI Kit

## 开发环境 / Development

建议使用 Node.js 24、npm 和 Chrome。Vue 3.0.0 是组件运行时的最低版本。仓库开发使用锁文件中的 Vue 和编译器版本。

Use Node.js 24, npm and Chrome for development. The library targets Vue 3.0.0 or newer within Vue 3. Keep the development compiler and runtime versions in sync.

```sh
npm ci
npm run preview
```

打开仓库根目录的 `index.html`。修改源码后重新执行预览构建并刷新页面。

Open `index.html` in the repository root. After changing a component, rebuild the preview and refresh the page.

## Source map / 代码位置

| Path | Responsibility / 用途 |
| --- | --- |
| `src/` | Vue components, catalog and styles / 组件实现、目录与样式 |
| `icons.js`, `desktop-theme.css` | Shared icon paths and theme variables / 图标和主题变量 |
| `site/` | Interactive Vue demos and guides / 交互示例与指南 |
| `scripts/` | Package build, site build and cover capture / 打包、预览页与封面生成 |
| `tests/` | Browser and installed-package tests / 浏览器与安装包验证 |

Edit component modules, `src/catalog.mjs` and `icons.js` at the source. The build regenerates `src/index.js` and `src/glyphs.js`. Keep those generated source files in sync with the input files.

请修改组件模块、目录或图标源文件。构建后检查自动生成的入口和图标文件，并与源文件一同提交。无需提交 `node_modules/`、`dist/`、`preview-dist/` 或安装压缩包。

## Checks / 验证

| Command | What it checks / 验证内容 |
| --- | --- |
| `npm run typecheck` | Build the library and check its declarations / 构建并检查类型声明 |
| `npm test` | Build and test the desktop and mobile previews / 构建并检查宽屏与窄屏预览 |
| `npm run verify:pack` | Install the tarball in fresh Vue 3.0.0 and 3.5.48 projects, then check type resolution, SSR and imports / 独立安装、类型、服务端渲染与导入 |
| `npm run docs:cover` | Regenerate the README image from the local Vue components / 使用本地组件重新生成封面 |

Chrome is the default browser. Set `MU_BROWSER=msedge` to use a locally installed Edge browser. Package verification installs dependencies in temporary directories and needs npm registry access.

新增组件时，请提供一个仅使用默认设置的示例，再展示常用属性、事件和插槽。涉及交互时，请覆盖键盘操作、窄屏布局和明暗主题。提交问题时请提供可复现的最小示例，移除登录凭据和个人数据。

Start each component page with a minimal example. Include relevant keyboard, narrow-screen and theme checks for interactive changes. Keep credentials and personal data out of reproductions and screenshots.
