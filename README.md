# MuUI Kit 3.0.0

![MuUI Kit for Vue 3 — workspace card with a progress bar, switch and actions](https://raw.githubusercontent.com/xyangsan/muui-kit/main/docs/cover.png)

**Vue 3.0+** · **TypeScript** · **ESM & CommonJS** · **MIT**

[中文](#中文) · [English](#english) · [Quick start / 快速开始](#quick-start) · [npm](https://www.npmjs.com/package/muui-kit) · [GitHub](https://github.com/xyangsan/muui-kit) · [Issues](https://github.com/xyangsan/muui-kit/issues)

## 中文

MuUI Kit 是面向 Vue 3 桌面端应用的组件库。用可搜索的选择器、表单校验、数据表格和抽屉，搭建从列表筛选到详情编辑的完整界面。

- **97 个组件及子组件**，支持全局注册和按需导入，内置 TypeScript 类型声明。
- **212 个线性图标**，支持明暗主题，可通过 CSS 变量调整颜色、圆角和控件高度。
- **224 个可交互示例**，覆盖 56 个组件与内置样式页面。克隆仓库后可在本地修改参数、查看代码和预览插槽。

## English

MuUI Kit is a Vue 3 component library for desktop web apps. Build a searchable list, edit a record in a drawer and validate its fields using the same set of controls.

- Register all 97 components and subcomponents as a plugin or import individual components with built-in TypeScript declarations.
- Choose from 212 line icons and customize light and dark themes with CSS variables.
- Explore 224 interactive examples across 56 pages in the local playground. The guides and example labels are in Chinese.

## Quick start

在已有的 Vue 3 项目中安装。Vue 是对等依赖，应用和组件库应共用同一个 Vue 实例。

Install in a Vue 3 project. Vue is a peer dependency. The app and the library should share one Vue runtime.

```sh
npm install muui-kit
```

预览页右上角的语言按钮可切换中英文并记住偏好。

Use the language button in the preview header to switch between English and Chinese. Your browser remembers the selection.

### Local imports / 按需引入

将示例保存为 `App.vue`。输入项目名称后点击保存，清空输入框时按钮会自动禁用。

Save this example as `App.vue`. Enter a project name to enable Save. Clear the input to disable it again.

```vue
<script>
import { ref } from 'vue'
import { MuInput, MuButton, toast } from 'muui-kit'
import 'muui-kit/style.css'

export default {
  components: { MuInput, MuButton },
  setup() {
    const name = ref('')
    const save = () => toast.success('Saved ' + name.value.trim())
    return { name, save }
  }
}
</script>

<template>
  <div class="project">
    <MuInput v-model="name" placeholder="Project name" clearable />
    <MuButton type="primary" icon="check" :disabled="!name.trim()" @click="save">
      Save
    </MuButton>
  </div>
</template>

<style scoped>
.project {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 420px;
}
</style>
```

### Plugin / 全局注册

如需在所有页面直接使用 `<mu-button>` 等组件，在应用入口注册插件并引入一次样式。

To use tags such as `<mu-button>` throughout your app, register the plugin and load the stylesheet once in your entry file.

```ts
import { createApp } from 'vue'
import MuUI from 'muui-kit'
import 'muui-kit/style.css'
import App from './App.vue'

createApp(App).use(MuUI).mount('#app')
```

### Themes and locale / 主题与语言

在组件样式之后引入自定义 CSS。在 `<html>` 上设置 `data-mu-theme="dark"`，挂载到 `body` 的弹层也会沿用深色主题。

Load overrides after the library stylesheet. Set `data-mu-theme="dark"` on `<html>` so overlays mounted in `body` inherit the dark theme.

```css
:root {
  --mu-color-primary: #2563eb;
  --mu-radius: 10px;
  --mu-control-height: 40px;
  --mu-calendar-day-height: 44px;
  --mu-avatar-overlap: 8px;
  --mu-skeleton-gap: 12px;
  --mu-notification-radius: 14px;
  --mu-segmented-selected-color: #2258bb;
}
```

在预览页的「自定义主题」中，可以搜索 64 个变量、按组还原或仅复制已更改的变量。浅色与深色配置分别保存。

The local theme editor supports 64 variables. Search by CSS name, reset a group or export only your changes. Light and dark settings are stored separately.

通过 `MuConfigProvider` 设置内置组件文案。Use `en` or `zhCn` to localize built-in labels.

```vue
<script>
import { MuConfigProvider, MuDatePicker, en } from 'muui-kit'
import 'muui-kit/style.css'

export default {
  components: { MuConfigProvider, MuDatePicker },
  data: () => ({ en, date: '' })
}
</script>

<template>
  <MuConfigProvider :locale="en">
    <MuDatePicker v-model="date" />
  </MuConfigProvider>
</template>
```

### API notes / 使用提示

| Component | 用法 | Usage |
| --- | --- | --- |
| `MuForm` | 将表单项的 `prop` 与 `model` 中的字段对应 | Match each field's `prop` to a key in `model`. |
| `MuUpload` | 用 `v-model:file-list` 绑定文件。仅预览时设置 `:auto-upload="false"` | Bind the list with `v-model:file-list`. Disable automatic upload for local previews. |
| `MuNotification` | 用 `v-model` 控制显示，或调用 `notification.success('已保存')` | Choose a corner and duration, or use the notification API. |
| `MuTableColumn` | 设置 `fixed="left"` 或 `fixed="right"` | Pin a column while scrolling horizontally. |
| `MuPagination` | 分别绑定当前页和每页数量 | Bind `v-model:current-page` and `v-model:page-size`. |
| `toast` | 在点击或挂载后调用，持续时间单位为毫秒 | Call after mount or on interaction. Use the returned handle's `close()` to dismiss a toast. |

### Upload / 文件选择

`accept="image"` 仅选择图片，`accept="file"` 接收任意文件。可将扩展名和 MIME 类型组合使用，例如 `accept=".png,.jpg,application/pdf"`。使用 `list-type="picture-card"` 开启照片墙，`width` 和 `height` 设置缩略图尺寸。启用 `directory` 后，`file.path` 保存相对路径。

Use `accept="image"` for images or `accept="file"` for all files. For manual uploads, set `:auto-upload="false"`, supply `action` or `http-request` and call `submit()` on the component ref. Validate file types and sizes on the server as well.

## Migration / 从 muui-vue 迁移

将依赖和导入路径一起更新。组件名、`mu-` 标签、CSS 变量及插件用法保持不变。

Replace the dependency and update both imports. Component names, `mu-` tags, CSS variables and plugin registration stay the same.

```sh
npm uninstall muui-vue
npm install muui-kit@3.0.0
```

```diff
-import MuUI from 'muui-vue'
-import 'muui-vue/style.css'
+import MuUI from 'muui-kit'
+import 'muui-kit/style.css'
```

## Utilities & styles / 工具与样式

组件库内置 22 个工具函数。支持按需导入，也可在安装插件后通过 `this.$mu` 调用。打开本地预览的 API 页签即可运行示例。

Import any of the 22 helpers directly or access them via `this.$mu` after installing the plugin. The API tab includes runnable examples.

```js
import { formatTime, toQuery } from 'muui-kit'

const date = formatTime(new Date(), 'YYYY-MM-DD')
const query = toQuery({ date, page: 1 })
```

布局使用 `MuRow` 与 `MuCol`。每行 24 栏。原来的 `MuLayout`、`MuBorder`、`MuColor` 已移除。引入 `muui-kit/style.css` 后，可用类名设置描边、色彩、边距、布局、文字省略和过渡动画。

Use `MuRow` and `MuCol` for the 24-column grid. Replace the removed layout wrapper with a row, and use the built-in CSS classes for borders and colors.

```html
<div class="mu-flex mu-gap-3 mu-border mu-rounded">
  <span class="mu-text-primary mu-ellipsis">Project overview</span>
</div>
```

## Local preview / 本地预览

在仓库根目录运行以下命令，然后打开 `index.html`。Run these commands from the repository root, then open `index.html`.

```sh
npm ci
npm run preview
```

预览构建会生成离线包。将其复制到另一个 Vue 3 项目后，可用以下命令本地安装。

The preview build also creates a tarball. Copy it into a Vue 3 project to install the local build.

```sh
npm install ./muui-kit-3.0.0.tgz
```

[Development / 开发与测试](https://github.com/xyangsan/muui-kit/blob/main/CONTRIBUTING.md) · [MIT License © XYANG](https://github.com/xyangsan/muui-kit/blob/main/LICENSE)
