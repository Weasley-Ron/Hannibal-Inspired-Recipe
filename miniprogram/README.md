# Rolodex Recipe Archive — 微信小程序外壳

该项目**不重写**现有 React / React Three Fiber 页面；小程序使用 `web-view` 加载已部署的 H5，因此 Full Prop、Inspect、Detail、双语、卡片、Three.js 交互均来自同一套页面代码。

## 你现在要做的事

1. 在微信开发者工具点击「导入」并选择本目录。
2. 在「详情」里填入你的正式小程序 AppID（`touristappid` 只能用于初步开发）。
3. 将现有 H5 项目部署到 HTTPS 域名，例如 `https://rolodex.example.com/`。
4. 编辑 `config.js`，把 `archiveUrl` 改为该部署地址。
5. 在微信公众平台 → 开发管理 → 开发设置中配置该 HTTPS 域名为「业务域名」，并按页面提示放置验证文件。
6. 在开发者工具中刷新、真机调试、上传并提交审核。

## 本地调试说明

- 手机小程序不能直接打开 `localhost:5173`。
- 开发阶段可在开发者工具「详情 → 本地设置」临时关闭合法域名校验，并使用一个临时 HTTPS 隧道地址测试。
- 上线与真机预览时必须使用已配置的正式 HTTPS 业务域名。

## 现有 H5 项目

`/Users/weasley/Documents/ai-recipe-roulette`

在该目录中构建：

```bash
npm run build
```

将生成的 `dist/` 部署到你的 HTTPS 域名根目录或 `/rolodex/` 路径。
