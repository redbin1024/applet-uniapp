# applet-uniapp（槿墨母婴 UniApp 2.0）

独立的纯 Vue 3 微信小程序工程，使用 uni-app、Vite、Vue 3、Pinia 和 SCSS。全部 212 个业务页面（主包 37 页 + 17 个业务分包共 175 页）与全部业务公共组件已 100% 迁入 Vue 3；原 `native/` 目录已彻底清除，仅通过 `vendor-subpackages/ec-canvas-sub` 保留独立的 ECharts 图表分包（`sub-pages/ec-canvas-sub`），确保主包源文件体积控制在 2 MiB 以内。

## 安装与运行

在本目录使用 Node.js 20.19 或更高版本执行以下命令。

```bash
npm install
npm run dev:mp-weixin
```

将 `dist/dev/mp-weixin` 导入微信开发者工具。

```bash
npm test
npm run build:mp-weixin
npm run check:mp-weixin
```

生产产物位于 `dist/build/mp-weixin`。构建检查覆盖全部页面文件、路由一致性、组件引用解析、独立图表分包与主包源文件体积（≤ 2 MiB）。

项目默认使用原微信小程序 AppID 和 API 域名。需要连接其他环境时，在本目录的 `.env.development.local` 或 `.env.production.local` 中设置 `VITE_API_BASE_URL`，并使用小程序已配置的合法请求域名。

## 代码结构

| 目录 | 用途 |
| --- | --- |
| `src/api` | 接口定义、环境配置、共享请求封装、AI/SSE 服务及业务接口 |
| `src/stores` | Pinia 登录态、员工资料和旧版缓存兼容 |
| `src/composables` | 导航栏尺寸、分享、提交状态、分页、护理搜索、AI 跟进分析 |
| `src/ui`、`src/styles` | 公共 Vue 3 组件、全局基础样式、颜色、圆角、表单及空状态样式 |
| `src/pages`、`src/sub-pages` | 主包 37 页与 17 个业务分包 175 页源码 |
| `vendor-subpackages` | 独立微信原生 ECharts 图表分包（`ec-canvas-sub`）及 `sitemap.json` |
| `build` | 后置拷贝图表分包插件（`wx-chart-subpackage.mjs`）与构建产物校验（`check-output.mjs`） |

新增接口统一维护在 `src/api/endpoints.js`，业务页面调用 `src/api` 下的领域接口。新增页面只需在 `src/pages.json` 中注册路由即可。流式分析、上传以及数组缓冲下载保留各自的微信 API 处理流程。

新登录页可记住账号。进入登录页时会清理旧版保存的明文密码。
