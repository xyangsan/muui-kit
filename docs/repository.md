# MuUI Kit 仓库设置

此文件记录建议用于 GitHub About 的内容。GitHub 不会自动将这些字段同步到仓库设置。

| 字段 | 内容 |
| --- | --- |
| Repository | `https://github.com/xyangsan/muui-kit.git` |
| Description | Vue 3 UI kit for desktop web apps with 97 components, 22 utilities, 212 icons, TypeScript and light/dark themes. 面向桌面端的 Vue 3 组件库，提供表单校验、数据表格与可定制主题。 |
| Website | `https://www.npmjs.com/package/muui-kit` |
| Topics | `muui-kit` `muui` `vue` `vue3` `vue3-ui` `ui-library` `component-library` `typescript` `icons` `dark-mode` |
| License | MIT © XYANG |

## 仓库内容

- 将组件库目录作为独立仓库的根目录。保留远端已有的 MIT 许可证和提交历史。不要将外层应用的源码、配置或历史一并上传。
- README 封面使用 [docs/cover.png](./cover.png)。npm 通过 GitHub 的 `main` 分支加载原图，需要先让该文件在 GitHub 上公开可读。
- `.github/workflows/ci.yml` 在主分支推送、拉取请求和手动触发时检查类型、浏览器及安装包。工作流只有代码读取权限，不发布 npm 包。
- `.github/ISSUE_TEMPLATE/` 和 `.github/pull_request_template.md` 提供问题反馈及变更检查清单。

## 本地验收

1. 执行 [开发说明](../CONTRIBUTING.md) 中的测试，使用 `npm run preview` 生成预览和离线安装包。
2. 在独立 Vue 3 项目中安装本地压缩包，确认 JavaScript 与 CSS 均来自 `muui-kit`。
3. 执行 `npm pack --dry-run` 检查包内文件。封面、预览页、开发配置及测试均保留在仓库中。
4. 从 `muui-vue` 迁移时，按 [README](../README.md) 更新依赖、锁文件及导入路径，在干净环境中确认可以安装 `muui-kit@3.0.0`。
