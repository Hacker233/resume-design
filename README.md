<p align=center><img width="200" src="https://p9-juejin.byteimg.com/tos-cn-i-k3u1fbpfcp/1c77fe2bae044429836b37aa9326f523~tplv-k3u1fbpfcp-watermark.image?" alt="猫步简历 Logo" /></p>

<h1 align="center">猫步简历</h1>
<h2 align="center">一款开源免费、AI 驱动的在线简历制作神器</h2>

<p align="center"><b>基于 Vue 3 + TypeScript + Vite + Element Plus + Pinia 实现</b></p>

<p align="center">
  <img src="https://img.shields.io/badge/Vue-3.5+-42b883?logo=vue.js&logoColor=white" alt="Vue">
  <img src="https://img.shields.io/badge/Vite-7.x-646CFF?logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Element%20Plus-2.x-409EFF?logo=elementplus&logoColor=white" alt="Element Plus">
  <img src="https://img.shields.io/badge/Pinia-2.x-ffd859?logo=pinia&logoColor=black" alt="Pinia">
  <img src="https://img.shields.io/badge/Node.js-20.19%2B%20%7C%2022-339933?logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License">
  <img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome">
</p>

<p align="center">
  <a href="https://maobucv.com/"><b>🌐 在线体验</b></a> |
  <a href="https://github.com/Hacker233/resume-design/issues"><b>🐛 问题反馈</b></a> |
  <a href="./deploy/README.md"><b>🚀 部署指南</b></a> |
  <a href="./changelog.md"><b>📝 更新日志</b></a>
</p>

> 如果这个项目对你有帮助，欢迎点一个 ⭐ Star 支持，也欢迎提交 PR / Issue 一起完善猫步简历。

# 目录

- [目录](#目录)
- [🚀 项目简介](#-项目简介)
- [✨ 核心亮点与功能](#-核心亮点与功能)
- [🎇 项目演示截图](#-项目演示截图)
- [🧭 页面与路由](#-页面与路由)
  - [核心页面](#核心页面)
  - [旧版入口重定向](#旧版入口重定向)
  - [其它页面](#其它页面)
- [🐶 技术栈](#-技术栈)
- [🏊 快速开始](#-快速开始)
  - [环境要求](#环境要求)
  - [拉取项目](#拉取项目)
  - [安装项目依赖](#安装项目依赖)
  - [环境变量配置](#环境变量配置)
  - [运行项目](#运行项目)
  - [构建模式](#构建模式)
- [⚙️ 构建与预渲染](#-构建与预渲染)
  - [构建流程](#构建流程)
  - [npm scripts 一览](#npm-scripts-一览)
  - [预渲染与 SEO](#预渲染与-seo)
  - [构建产物检查](#构建产物检查)
- [🧱 项目结构说明](#-项目结构说明)
- [🐨 在线简历设计器](#-在线简历设计器)
  - [设计器简介](#设计器简介)
  - [目录与数据流](#目录与数据流)
  - [模板与主题开发](#模板与主题开发)
- [🧩 积木渲染与兼容能力](#-积木渲染与兼容能力)
  - [保留模块](#保留模块)
  - [后台管理与预览](#后台管理与预览)
  - [兼容注意事项](#兼容注意事项)
- [🗑️ 旧版设计器清理说明](#-旧版设计器清理说明)
  - [已下线入口与重定向](#已下线入口与重定向)
  - [已删除内容](#已删除内容)
  - [为什么保留旧共享渲染栈](#为什么保留旧共享渲染栈)
- [🛠️ 后台管理](#-后台管理)
- [🔍 SEO 与预渲染](#-seo-与预渲染)
- [🚀 部署](#-部署)
  - [部署命令](#部署命令)
  - [敏感文件与 .gitignore](#敏感文件与-gitignore)
- [🤝 开发规范与贡献指南](#-开发规范与贡献指南)
- [❓ 常见问题](#-常见问题)
- [🚟 项目交流](#-项目交流)
- [🚉 问题反馈](#-问题反馈)
- [🍜 License](#-license)
- [贡献者](#贡献者)

# 🚀 项目简介

猫步简历（resume-design）是一个开源免费的在线简历制作与模板分享平台，当前仓库为前端项目，完全开源免费。项目面向求职者、模板创作者和开发者，提供从模板选择、在线编辑、AI 辅助到 PDF / PNG / JSON / Markdown 导出的完整简历制作流程。

当前主线已经完成设计器收敛与代码清理：

- **用户端保留一套在线简历设计器**：入口为 `/designResume/:id`，专注于简历模块配置、主题调整、实时预览与多格式导出。
- **模板与预览链路完整保留**：模板列表 `/resume`、模板详情、在线预览、PDF / PNG 导出以及后台模板管理继续可用。
- **旧版设计器入口已下线并重定向**：`/designer`、`/custom`、`/template`、`/legoDesigner`、`/legoTemplateList`、`/postWorkSuccess`、`/person/legoCreate` 等旧入口已下线并重定向到对应可用页面。
- **历史数据继续兼容**：旧共享渲染栈、积木渲染组件、积木字体、后台积木管理以及 `/legoPrintPdfPreview` 均保留，已有模板、历史评论和积木作品仍可渲染、预览和管理。
- **SEO 与部署能力完善**：`build:ssr` 会预渲染模板详情页与 `sitemap.html`，项目提供 Docker + Nginx + 阿里云 ACR 的一键部署与回滚脚本。

项目已发布两个纯前端版本，这两个纯前端版本之后，项目将接入后台系统。如果单纯想要学习前端，可以直接下载发布的两个版本之一；如果想要学习设计器、后台管理或完整部署方案，直接拉取最新前端代码即可。

在线地址：[https://maobucv.com](https://maobucv.com/)

纯前端版本：<https://github.com/huajian-pro/resume-design/releases>

# ✨ 核心亮点与功能

### 简历制作

- [x] **在线简历设计器**：`/designResume/:id`，按模块配置简历数据，支持实时预览与多页管理
- [x] **主题自定义**：字体、颜色、背景、间距、页面尺寸、模块样式等均可调整
- [x] **模板体系**：简历模板列表、分类与风格、模板详情、后台模板管理与审核
- [x] **多格式导出**：支持导出高清 PDF / PNG，以及 Markdown / JSON 数据
- [x] **在线预览与分享**：支持简历预览弹窗、独立预览页与在线简历预览
- [x] **草稿与数据导入导出**：支持保存草稿、在线编辑以及导入 / 导出 JSON 数据
- [x] **AI 辅助**：AI 智能生成简历、AI 简历诊断、AI JSON 转 Markdown、AI 润色与生成日志记录
- [x] **个人中心**：个人信息、账号设置、我的简历、我的评论、资产积分、导出记录、AI 生成 / 优化记录、在线简历、我的测评等

### 内容与资源

- [x] Word / PPT 简历模板浏览与下载
- [x] 软件分享、网站分享、网盘资源分享与详情页
- [x] 文章 / 资讯管理与详情页
- [x] 图片压缩工具
- [x] WebCode 页面
- [x] 会员充值与会员权益
- [x] 友链申请、站点地图与友情链接
- [x] 积分简币体系与支付订单
- [x] 邮箱验证码登录注册、忘记密码、重置密码
- [x] 评论体系与历史评论兼容展示

### 后台管理

- [x] 管理面板与网站数据统计
- [x] 模板管理（旧模板、新版设计器模板、分类、风格、待审核模板）
- [x] 用户管理、会员管理、组织管理、赞助者列表
- [x] 简历列表、导出记录、评论列表
- [x] Word / PPT 模板与分类管理
- [x] 文章、分类与发布管理
- [x] 积分配置、简币流水、支付订单统计
- [x] 网站配置、友链管理、微信群管理、首页菜单与后台菜单配置
- [x] 软件 / 网站 / 网盘资源分享管理
- [x] AI 模型列表与 AI 调用日志
- [x] 积木分类、积木模板与用户积木作品管理
- [x] 组织管理员独立后台（`/orgAdmin`）

### 工程化与兼容

- [x] **SEO 预渲染**：模板详情页与 `sitemap.html` 构建时静态预渲染
- [x] **首屏与资源优化**：字体使用 WOFF2，模板静态页跳过 Vue 挂载，图片优化与按需加载
- [x] **一键部署**：Docker 多阶段构建、阿里云 ACR 推送、服务器容器更新与健康检查
- [x] **兼容保留**：旧共享渲染栈与积木渲染 / 后台管理链路继续可用
- [x] **规范提交**：commitlint + husky + lint-staged + commitizen

# 🎇 项目演示截图

**网站首页：**
<p align=center><img src="https://p9-juejin.byteimg.com/tos-cn-i-k3u1fbpfcp/e6475e91ab344eb28f338ea50716face~tplv-k3u1fbpfcp-zoom-in-crop-mark:1512:0:0:0.awebp?" alt="网站首页"  /></p>

**管理端：**

<p align=center><img src="https://p1-juejin.byteimg.com/tos-cn-i-k3u1fbpfcp/2f4565ce066d4d9491eb9280b9a5b6a8~tplv-k3u1fbpfcp-watermark.image?" alt="管理端"  /></p>

**在线简历设计器：**

<p align=center><img src="https://p9-juejin.byteimg.com/tos-cn-i-k3u1fbpfcp/732352538cf94b53b9f083e32dad389e~tplv-k3u1fbpfcp-watermark.image?" alt="在线简历设计器"  /></p>

......更多页面请到官网体验：[猫步简历](https://maobucv.com/)

# 🧭 页面与路由

## 核心页面

| 路由 | 说明 |
| --- | --- |
| `/` | 网站首页，展示模板、功能介绍、友链与社群入口 |
| `/resume` | 简历模板列表页 |
| `/resumedetail/:id` | 简历模板详情页 |
| `/designResume/:id` | **当前唯一在用的在线简历设计器** |
| `/createTemplate` | 管理端模板创建 / 编辑页（需要管理员权限） |
| `/pdfPreview` | 老版本简历预览页（兼容保留） |
| `/resumePreview` | 新版设计器预览页 |
| `/outResumePreview` | 外部 / 导出预览页 |
| `/online/:id` | 在线简历预览页（兼容保留） |
| `/legoPrintPdfPreview` | 积木制作打印预览页（兼容保留） |
| `/word`、`/wordPreview/:id` | Word 模板列表与详情 |
| `/ppt`、`/pptPreview/:id` | PPT 模板列表与详情 |
| `/generateAiResume` | AI 智能简历生成 |
| `/aiDiagnosticCV` | AI 简历诊断 |
| `/resumeService` | 简历定制服务 |
| `/imgCompress` | 图片压缩工具 |
| `/membership` | 会员充值 |
| `/linksApply` | 友链申请 |
| `/sitemap` | 站点地图（构建时同时生成静态 `sitemap.html`） |
| `/person/*` | 个人中心（个人信息、账号设置、我的简历、评论、积分、导出记录、AI 日志等） |
| `/admin/*` | 后台管理系统，默认重定向 `/admin/panel` |
| `/orgAdmin/*` | 组织管理员后台 |
| `/:pathMatch(.*)*` | 404 页面 |

## 旧版入口重定向

以下旧入口已不再渲染旧页面，统一保留路由重定向，避免历史链接失效：

| 旧入口 | 当前行为 |
| --- | --- |
| `/designer` | 重定向至 `/resume` |
| `/custom` | 重定向至 `/resume` |
| `/template` | 重定向至 `/resume` |
| `/legoDesigner` | 重定向至 `/resume` |
| `/legoTemplateList` | 重定向至 `/resume` |
| `/postWorkSuccess` | 重定向至 `/resume` |
| `/person/legoCreate` | 重定向至 `/person/myResume` |

## 其它页面

- 登录相关：`/emailVerify`、`/forgetPassword`、`/resetPassword`、`/QQLogin`
- 内容分享：`/soft`、`/softDetail/:sourceId`、`/website`、`/websiteDetail/:websiteId`、`/panshare`、`/panShareDetail`、`/articleDetail`、`/webCode`
- 站点相关：`/orgSettled`、`/deployDoc`、`/noPermission`、`/404`

# 🐶 技术栈

**前端技术栈：**

- Node.js 20.19+（推荐 Node 22，生产镜像使用 Node 22）
- Vue 3.5+
- Vite 7.x
- TypeScript 5.x
- Element Plus 2.x
- Pinia 2.x
- Vue Router 4.x
- VueUse Head（SEO / 页面标题）
- Axios、html2canvas、Puppeteer（构建预渲染）、Sharp（图片优化）

**构建与部署：**

- pnpm（锁文件为 `pnpm-lock.yaml`，Docker 构建使用 pnpm 10）
- Docker 多阶段构建 + Nginx 静态站点
- 阿里云 ACR 镜像仓库
- Husky / lint-staged / commitlint / Commitizen

**后端技术栈（独立后端项目）：**

- Nest.js
- MongoDB
- MinIO

# 🏊 快速开始

## 环境要求

- **Node.js**：`20.19+` 或 `22.12+`，推荐使用与 Docker 构建一致的 Node 22
- **包管理工具**：推荐 [pnpm](https://pnpm.io/installation)，也可以使用 npm / yarn
- **Git**
- **Chromium / Chrome**：仅在执行 `build:ssr` 预渲染模板页时需要
- **网络**：`generate:prerender-data` 和预渲染默认访问 `https://maobucv.com`，可通过 `PRERENDER_API_BASE` 覆盖
- **后端服务**：本地开发可连接官方后端或自建后端；纯前端页面开发可不受影响

> pnpm 全局安装方法：`npm i -g pnpm`

## 拉取项目

```bash
git clone https://github.com/Hacker233/resume-design.git
cd resume-design
```

## 安装项目依赖

```bash
# 使用 pnpm 安装依赖（推荐）
pnpm install
```

`postinstall` 会尝试安装 Husky Git hooks，并通过 Puppeteer 下载 Chrome。若网络受限，可以忽略 Puppeteer 下载失败，改用系统已有的 Chrome / Chromium。

注意：如果安装失败，请切换网络、清理 npm / pnpm 缓存后重试。

## 环境变量配置

项目使用 `.env.*` 文件配置环境变量，最终由 `src/config/index.ts` 和 `vite.config.ts` 读取。

| 文件 | 用途 |
| --- | --- |
| `.env.development` | 本地开发环境，默认连接 `http://localhost:3399` |
| `.env.production` | 生产环境通用配置，默认连接 `https://maobucv.com` |
| `.env.spa` | 纯 SPA 构建模式（`VITE_BUILD_MODE=spa`） |
| `.env.ssr` | 预渲染构建模式（`VITE_BUILD_MODE=ssr`） |

常用环境变量：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `VITE_SERVER_ADDRESS` | 开发：`http://localhost:3399`；生产：`https://maobucv.com` | 后端接口地址 |
| `VITE_PUBLIC_PATH` | `/` | 静态资源公共路径 |
| `VITE_OUTPUT_DIR` | `dist` | 构建输出目录 |
| `VITE_BUILD_MODE` | `spa` / `ssr` | 构建模式，由 `.env.spa` / `.env.ssr` 指定 |
| `VITE_BUILD_COMPRESS` | `none` | 构建压缩方式：`gzip`、`brotli` 或 `none` |
| `VITE_BUILD_COMPRESS_DELETE_ORIGIN_FILE` | `false` | 压缩后是否删除原文件 |
| `PRERENDER_API_BASE` | `https://maobucv.com` | 预渲染数据接口地址 |
| `PRERENDER_API_TIMEOUT` | `15000` | 预渲染接口请求超时（毫秒） |
| `PRERENDER_CONCURRENCY` | `4` | 预渲染并发数（最大 4） |
| `PRERENDER_PORT` | `5137` | 预渲染阶段本地服务端口 |

如需连接自己的后端，将对应环境文件中的 `VITE_SERVER_ADDRESS` 改为你的后台地址即可：

```env
VITE_SERVER_ADDRESS=https://your-api.example.com
```

`src/config/index.ts` 中还可以配置用户最多可保存的在线简历数量、是否开启邮箱验证、支付方式等站点参数。

## 运行项目

进入项目目录，执行：

```bash
pnpm dev
```

注意：如果运行失败，建议检查依赖是否安装完整，以及 Node 版本是否满足 Vite 7 的要求（Node 20.19+ / 22+）。

## 构建模式

| 命令 | 说明 |
| --- | --- |
| `pnpm build` | 等同于 `pnpm build:ssr`，生产构建 + 数据生成 + 模板页预渲染 |
| `pnpm build:ssr` | 完整生产构建，生成模板数据、预渲染数据、模板静态页和 `sitemap.html` |
| `pnpm build:spa` | 纯 SPA 构建，不进行预渲染，适合只部署单页应用或调试 |
| `pnpm build:local` | 清理 `dist` 后直接执行 `vite build` |
| `pnpm build:dev` | 使用 development 模式构建 |
| `pnpm preview` | 先执行完整构建，再使用 `vite preview` 预览 |
| `pnpm preview:dist` | 直接预览已有的 `dist` 构建产物 |
| `pnpm preview:dev` | 以 development 模式构建并预览 |

# ⚙️ 构建与预渲染

## 构建流程

`pnpm build:ssr` 会按以下顺序执行：

1. **清理输出目录**：`rimraf dist` 清空旧的构建产物。
2. **生成模板数据** `generate-templates`：执行 `handleTemplateJson.js`，读取 `ssr-data/` 下的模板、Word、PPT 数据，生成 `public/static/templates.json`、`words.json`、`ppt.json`、`public/sitemap.xml` 以及 `src/static/` 下的静态数据模块。
3. **生成预渲染数据** `generate:prerender-data`：执行 `generate-prerender-data.ts`，从后端接口获取友链、微信群等公开数据并生成静态页脚数据，写入 `.temp/prerender-data.json`。
4. **Vite 生产构建 + Puppeteer 预渲染**：执行 `vite build --mode ssr`，构建前端资源，并读取 `public/static/templates.json` 中的模板列表，用 Puppeteer 预渲染模板详情页、首页与 `sitemap.html`。

构建完成后的关键产物：

- `dist/index.html`：SPA 入口（构建后会注入静态页脚 / 首屏内容）
- `dist/template/template-*.html`：每个已发布简历模板的静态预渲染页
- `dist/sitemap.html`：静态站点地图页面
- `dist/sitemap.xml`：由 `handleTemplateJson.js` 生成的站点地图 XML
- `dist/static/`：JS、CSS、字体、图片等静态资源
- `.temp/prerender-data.json`：构建过程生成的预渲染数据（已 gitignore）

## npm scripts 一览

| 脚本 | 说明 |
| --- | --- |
| `pnpm dev` | 启动 Vite 开发服务器 |
| `pnpm build` / `pnpm build:ssr` | 完整生产构建与预渲染 |
| `pnpm build:spa` | 纯 SPA 构建 |
| `pnpm generate-templates` | 根据 `ssr-data/` 生成模板列表 JSON、静态数据模块与 `sitemap.xml` |
| `pnpm generate:prerender-data` | 生成 `.temp/prerender-data.json` |
| `pnpm preview` / `pnpm preview:dist` / `pnpm preview:dev` | 预览构建结果 |
| `pnpm eslint` | 运行 ESLint 并自动修复 `src` 下的 JS / Vue 文件 |
| `pnpm prettier` | 使用 Prettier 格式化项目文件 |
| `pnpm commit` | 使用 Commitizen 生成规范提交信息 |
| `pnpm fix-memory-limit` | 调整构建内存上限 |
| `pnpm deploy` | 交互式一键部署（详见部署章节） |
| `pnpm deploy:init` | 初始化 / 修改 `deploy/web.env` |
| `pnpm deploy:build` | 构建前端 Docker 镜像并推送到 ACR |
| `pnpm deploy:local` | 本地构建并部署到远程服务器 |
| `pnpm deploy:remote` / `pnpm deploy:remote-build` | 远程服务器拉取镜像部署 / 远程服务器构建部署 |
| `pnpm deploy:status` / `pnpm deploy:rollback` / `pnpm deploy:clean` | 查看状态日志 / 回滚版本 / 清理旧镜像容器 |

## 预渲染与 SEO

项目针对搜索引擎做了以下处理：

- 使用 `@vueuse/head` 和 `src/config/seo.ts` 统一管理页面标题、关键词与描述。
- `build:ssr` 构建时，通过 Puppeteer 将每个已发布模板渲染为 `dist/template/template-*.html`，页面内包含模板标题、描述、关键词、模板内容和页脚友链等静态 HTML。
- `public/static/templates.json` 与 `src/static/templates.ts` 等构建数据会被模板列表页、站点地图和预渲染流程复用。
- `src/main.ts` 会检测 `__PRERENDER_INJECTED` 和 `.html` 模板静态页；模板静态页不会重复挂载 Vue 应用，避免预渲染内容被覆盖或闪烁。

预渲染依赖本机可执行的 Chromium / Chrome，并默认需要访问 `https://maobucv.com`。在 Docker 或自定义本地环境中可以通过 `PUPPETEER_EXECUTABLE_PATH` 指定系统浏览器路径，或通过 `PRERENDER_API_BASE` 指向测试 / 生产接口。

> `ssr-data/` 是 `generate-templates` 与模板预渲染的数据源；如果线上模板有新增或变更，需要同步更新其中的模板 / Word / PPT JSON 数据后再构建，否则生成的模板列表、静态模板页和 `sitemap.xml` 仍是旧数据。

## 构建产物检查

完整构建后建议至少检查以下内容：

- `dist/template/template-*.html` 数量与当前已发布模板数量一致
- 每个模板页均包含模板 ID、简历渲染区域、模块内容和友链，且不包含接口错误提示
- `dist/index.html` 与 `dist/sitemap.html` 中的友链正常
- 产物中包含 WOFF2 字体，且没有意外生成 `.map`、`.gz`、`.ttf` 等不需要的文件（按项目压缩配置确认）
- 首页、`/resume`、`/designResume/:id`、`/sitemap`、`/legoPrintPdfPreview` 等关键页面可正常访问

# 🧱 项目结构说明

```text
resume-design
├── .github/                    // GitHub 配置
├── .husky/                     // Git hooks
├── build/                      // Vite 构建辅助配置
├── deploy/                     // 部署脚本、Dockerfile、Compose、Nginx 示例
│   ├── cli.js                  // npm run deploy 入口
│   ├── Dockerfile              // Node 22 + pnpm + Chromium + Nginx 多阶段构建
│   ├── docker-compose.yml      // 服务器容器编排
│   ├── deploy.sh               // 服务器拉取镜像、启动与健康检查
│   ├── deploy-remote-build.sh  // 服务器远程构建部署
│   ├── README.md               // 详细部署文档
│   ├── web.env.example         // 部署配置模板（真实 web.env 不入库）
│   └── server-assets.example/  // 服务器初始化文件示例
├── doc/                        // 相关文档
├── public/                     // 公共静态资源（favicon、iconfont、静态 JSON 等）
├── ssr-data/                   // 预渲染使用的模板 / Word / PPT 数据
├── src
│   ├── App.vue
│   ├── assets/                 // 图片、字体等静态资源
│   ├── components/             // 全局公共组件
│   ├── components.d.ts         // 组件自动注册声明（构建生成）
│   ├── config/                 // 项目配置（接口地址、SEO 等）
│   ├── dictionary/             // 项目字典映射（评论类型等）
│   ├── directives/             // 自定义指令
│   ├── hooks/                  // 公共 hooks
│   ├── http/
│   │   └── api/                // 按业务拆分的接口封装
│   ├── interface/              // TypeScript 接口定义
│   ├── main.ts                 // 主入口文件
│   ├── material/               // 旧共享渲染栈：物料组件（保留兼容）
│   ├── options/                // 旧共享渲染栈：属性设置面板（保留兼容）
│   ├── router/                 // 路由配置
│   ├── schema/                 // 旧共享渲染栈：模型 JSON 定义（保留兼容）
│   ├── static/                 // 构建生成的模板静态数据
│   ├── store/                  // Pinia 全局状态管理
│   ├── style/                  // 公共样式
│   ├── template/               // 旧共享渲染栈：模板渲染（保留兼容）
│   ├── utils/                  // 公共工具函数（PDF 导出、通用格式化等）
│   └── views
│       ├── index/              // 网站首页
│       ├── resumeList/         // 简历模板列表
│       ├── resumeContent/      // 简历模板详情
│       ├── designerResume/     // 当前在线简历设计器
│       ├── createTemplate/     // 设计器公共组件、模板编辑与预览
│       ├── LegoDesigner/       // 保留的积木渲染、widgets、schema、类型、字体
│       ├── admin/              // 后台管理页面
│       ├── orgAdmin/           // 组织管理员页面
│       ├── person/             // 个人中心
│       ├── PdfPreview/         // 老版本简历预览（兼容）
│       ├── onlinePreview/      // 在线简历预览（兼容）
│       ├── word/、wordPreview/ // Word 模板
│       ├── ppt/、pptPreview/   // PPT 模板
│       ├── sitemap/            // 站点地图
│       └── ...                 // AI、会员、图片压缩、内容分享等页面
├── generate-prerender-data.ts  // 获取友链/社群并生成预渲染页脚数据
├── handleTemplateJson.js       // 构建前生成模板列表 JSON、src/static 数据与 sitemap.xml
├── index.html
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── tsconfig.node.json
├── types/
├── vite.config.ts
└── README.md
```

注意：由于项目在不断更新迭代，项目目录结构可能会改变。

# 🐨 在线简历设计器

## 设计器简介

当前唯一在用的在线简历设计器入口为 `/designResume/:id`，主页面位于 `src/views/designerResume/`。它复用 `src/views/createTemplate/designer/` 下的公共设计器组件与属性设置面板，主要能力包括：

- 按简历模块配置数据（教育经历、工作经历、项目经历、技能、自定义模块等）
- 主题配置：字体、颜色、背景、间距、页面尺寸、模块样式等
- 多页管理与实时预览
- 预览弹窗、独立预览页
- 导出 PDF / PNG：导出过程带进度提示，生成结果通过浏览器下载
- 导出 Markdown / JSON 数据，支持 AI JSON 转 Markdown
- 模板创建与后台审核：管理员通过 `/createTemplate` 以及后台模板管理维护模板

## 目录与数据流

当前设计器相关的主要目录与职责：

| 路径 | 职责 |
| --- | --- |
| `src/views/designerResume/index.vue` | 设计器主页面，组织导航栏、数据配置、渲染预览、弹窗与导出 |
| `src/views/designerResume/components/` | 设计器专用组件（`NavBar.vue`、`DownloadDialog.vue`、`DownloadOptionCard.vue`、`PageEditorList.vue` 等） |
| `src/views/createTemplate/designer/` | 公共设计器组件、schema、setters、hooks 等（当前设计器复用） |
| `src/views/createTemplate/previewer/` | 新版预览页 `/resumePreview` |
| `src/views/createTemplate/outPreviewer/` | 外部 / 导出预览页 `/outResumePreview` |
| `src/store/createTemplate.ts` | 当前设计器使用的 Pinia store |
| `src/utils/pdf.ts` | PDF / PNG 导出工具（当前保留新版导出方法） |
| `src/http/api/createTemplate.ts` | 设计器模板与用户模板相关接口 |

设计器的大致数据流：

1. 页面根据路由参数 `id` 请求模板或用户模板数据。
2. 数据写入 `useCreateTemplateStore`，驱动左侧数据配置与右侧 `ResumeRender` 实时渲染。
3. 主题配置、模块编辑、多页管理直接更新 store。
4. 导出时由 `utils/pdf.ts` 与导出组件生成 PDF / PNG，并展示进度与下载入口。
5. 预览与分享通过预览弹窗或 `/resumePreview` / `/outResumePreview` / `/online/:id` 等页面展示。

## 模板与主题开发

- 模板数据保存在后端，前端模板列表、模板详情和在线渲染分别由 `/resume`、`/resumedetail/:id`、`/designResume/:id` 等页面处理。
- 模板创建 / 编辑能力集中在 `src/views/createTemplate/designer/`，管理员可通过 `/createTemplate` 以及后台 `CreateTemplateManage` 相关页面维护新版模板和模板风格。
- 面向旧共享渲染栈的物料组件和属性面板仍位于 `src/material/`、`src/options/`、`src/template/`、`src/schema/`；如果仅维护当前新版设计器，请优先查看 `src/views/createTemplate/designer/` 下的 schema、setters 和 components。
- 修改导出逻辑时注意同时验证 PDF 与 PNG 的导出结果，尤其是多页、字体和图标资源。

# 🧩 积木渲染与兼容能力

积木创作编辑器已从用户端下线，但积木的渲染、预览、字体与后台管理能力仍然保留。维护时请勿直接删除整个 `src/views/LegoDesigner/` 目录。

## 保留模块

| 路径 | 说明 |
| --- | --- |
| `src/views/LegoDesigner/render/index.vue` | 积木渲染页面 `RenderPage`，供后台积木模板预览等复用 |
| `src/views/LegoDesigner/render/PreviewImage/` | 后台预览弹窗中的图片预览封装 |
| `src/views/LegoDesigner/render/LegoPrintPdfPreview/` | `/legoPrintPdfPreview` 页面，通过 `getLegoUserResumeByIdAsync` 加载积木 JSON 并渲染 |
| `src/views/LegoDesigner/widgets/` | 积木渲染组件与 `WIDGET_MAP` 注册表；`widgets/icon/iconfont.ts` 仍供 `IconSelectPop` 使用 |
| `src/views/LegoDesigner/types/` | 积木类型定义 |
| `src/views/LegoDesigner/schema/index.ts` | 积木 JSON schema 定义 |
| `src/views/LegoDesigner/hooks/useSelectWidgetItem.ts` | 积木组件内部使用的选择 hook |
| `src/views/LegoDesigner/utils/common.ts` | 日期格式化方法与 `getIntegralPayNumber` 等共享方法 |
| `src/views/LegoDesigner/assets/font/` | 全局引入的 `legoFont.css` 与 WOFF2 字体文件 |
| `src/store/lego.ts` | 积木渲染相关 Pinia store（`useLegoJsonStore` 等） |
| `src/http/api/lego.ts` | 保留 `getLegoUserResumeByIdAsync` 与后台积木管理接口 |
| `src/views/admin/legoManage/` | 后台积木分类、积木模板、用户作品管理页面 |

## 后台管理与预览

- 后台积木管理入口仍保留在 `/admin/legoCategory`、`/admin/legoTemplateListManage`、`/admin/legoUserTemplateList`。
- 后台积木模板列表使用 `RenderPage` 与 `PreviewImage` 作为预览能力。
- `/legoPrintPdfPreview?id=<id>` 用于加载历史积木作品数据并渲染打印预览。
- 历史评论类型 `legoTemplate` 仍保留在 `commentType` 中，`commentType.legoTemplate.path` 已调整为 `/resume`，评论列表可以继续展示历史数据。

## 兼容注意事项

- 不要删除 `src/views/LegoDesigner/assets/font/legoFont.css`：`src/main.ts` 全局引入了该文件。
- 不要删除 `src/views/LegoDesigner/utils/common.ts` 中的 `legoFormatDate`、`legoFormatDateRange`、`getIntegralPayNumber`：积木日期组件与当前设计器 `NavBar` 仍在使用。
- 不要删除 `widgets/icon/iconfont.ts`：当前设计器的 `IconSelectPop` 依赖它。
- 调整积木相关代码前，建议全仓搜索 `LegoDesigner`、`legoDesigner`、`legoPrintPdfPreview`、`useLegoJsonStore` 等引用，确认不影响后台预览、历史数据渲染与打印预览。

# 🗑️ 旧版设计器清理说明

项目已完成三批旧设计器清理，目的是收敛用户端入口、移除冗余编辑器代码和专用资源，降低维护成本与构建体积，同时确保当前在线简历设计器、旧共享渲染栈、积木兼容能力和 SEO 预渲染不受影响。

## 已下线入口与重定向

| 旧入口 | 当前行为 |
| --- | --- |
| `/designer` | 重定向至 `/resume` |
| `/custom` | 重定向至 `/resume` |
| `/template` | 重定向至 `/resume` |
| `/legoDesigner` | 重定向至 `/resume` |
| `/legoTemplateList` | 重定向至 `/resume` |
| `/postWorkSuccess` | 重定向至 `/resume` |
| `/person/legoCreate` | 重定向至 `/person/myResume` |

## 已删除内容

- 旧 `/designer`、`/custom`、`/template` 页面及对应模板贡献页面（`myContribute`、`myResumeOld` 等）
- 旧首页自定义模板组件 `CustomTemplate.vue` 与旧的全局 `TemplateCard` 组件
- 积木编辑器主页面 `src/views/LegoDesigner/index.vue`
- 积木编辑器专用目录：`src/views/LegoDesigner/components/`、`setters/`、`config/`、`postWordSuccess/`
- 积木编辑器专用 hooks、截图与背景图资源、`utils/html2img.ts`、`utils/pdf.ts`、`schema/widgetConfig.ts`
- 用户端积木页面：`src/views/legoTemplateList/`、`src/views/person/legoCreate/`
- 首页未使用的积木介绍组件 `LegoDesignIntroduce.vue` 及 `lego-index` 图片
- 旧设计器中已无引用的 API 封装与旧导出方法

## 为什么保留旧共享渲染栈

`src/template/`、`src/material/`、`src/options/`、`src/schema/` 以及相关 store、工具仍被历史简历模板渲染、`/pdfPreview`、`/online/:id`、`/resumePreview`、`/outResumePreview` 等链路使用；`src/views/LegoDesigner/` 也被后台预览与 `/legoPrintPdfPreview` 使用。因此这些代码采取“下线用户端入口、保留底层渲染能力”的策略，而不是整目录删除。

> 贡献者在提交新的清理改动前，请先确认目标代码没有被当前设计器、后台管理、预览导出或构建脚本引用，并至少运行一次 `pnpm build:spa` 与 `pnpm build:ssr`。

# 🛠️ 后台管理

后台入口为 `/admin`，默认跳转 `/admin/panel`，需要管理员权限。主要模块如下：

- **面板**：网站数据统计与概览
- **模板管理**：旧模板列表 / 分类 / 新增 / 审核，新版模板列表、模板风格、用户简历模板
- **用户与会员**：用户列表、会员列表、会员配置、组织管理、赞助者列表
- **简历与导出**：简历列表、导出记录
- **内容管理**：评论列表、文章列表 / 分类 / 发布
- **模板资源**：Word 模板与分类、PPT 模板与分类
- **积分与支付**：积分日志、简币消费配置、付费列表、易支付订单、当面付订单
- **站点配置**：网站配置、友链管理、微信群管理、首页菜单、后台菜单、组织菜单
- **资源分享**：软件分享、网站分享、网盘分享及其分类 / 类型管理
- **AI 管理**：AI 模型列表、AI 调用日志
- **积木管理**：积木分类、积木模板列表、用户积木作品列表

组织管理员拥有独立后台 `/orgAdmin`，包含组织面板、用户列表、简历模板、支付订单、易支付记录等页面。

后台页面位于 `src/views/admin/` 与 `src/views/orgAdmin/`，接口封装位于 `src/http/api/`。

# 🔍 SEO 与预渲染

- **全局 SEO 配置**：`src/config/seo.ts` 提供站点默认 `title`、`description`、`keywords`，路由 meta 中维护页面标题。
- **动态页面 head**：使用 `@vueuse/head` 的 `useHead` 按页面数据更新标题与描述。
- **模板页预渲染**：`handleTemplateJson.js` 生成模板列表与模板 SEO 数据，`generate-prerender-data.ts` 获取友链与社群并生成静态页脚数据，`vite.config.ts` 中的预渲染流程使用 Puppeteer 输出每个模板的静态 HTML。
- **静态模板页跳过挂载**：`src/main.ts` 中检测到 `.html` 模板页或预渲染注入标记时跳过 Vue 挂载，保证静态内容稳定。
- **sitemap**：构建生成 `dist/sitemap.html`，同时网站提供 `/sitemap` 页面。
- **友链与社群**：首页与 `sitemap.html` 均展示友链；`generate-prerender-data` 会从接口获取友链、微信群并生成静态页脚。

# 🚀 部署

生产环境推荐使用 Docker 部署：本地构建前端镜像并推送到阿里云 ACR，服务器通过 Docker Compose 启动 `resume-web` 容器（Nginx 提供静态站点服务）。完整的“小白版”部署步骤、服务器准备、Nginx 配置、HTTPS、回滚和排障说明见 [deploy/README.md](./deploy/README.md)。

```bash
# 首次使用可初始化部署配置
npm run deploy:init

# 交互式一键部署
npm run deploy
```

## 部署命令

| 命令 | 说明 |
| --- | --- |
| `npm run deploy` | 交互式部署主流程：检查配置 → 构建 / 选择镜像 → 推送 ACR → 部署到服务器 → 健康检查 |
| `npm run deploy:init` | 初始化或修改 `deploy/web.env` 部署配置 |
| `npm run deploy:build` | 本地 Docker 构建前端镜像并推送到 ACR，支持 `--tag` 指定版本 |
| `npm run deploy:local` | 本机执行 `build:ssr` → 校验 `dist` → 打包镜像推送 ACR → 远程部署 |
| `npm run deploy:remote` | 构建 / 上传并远程部署前端（支持 `--skip-build` / `--skip-upload`） |
| `npm run deploy:remote-build` | 将源码上传到服务器并在服务器上构建部署 |
| `npm run deploy:status` | 查看前端容器状态，支持 `--logs` 查看日志 |
| `npm run deploy:rollback` | 回滚到指定镜像版本 |
| `npm run deploy:clean` | 清理旧镜像 / 容器，支持 `--deep` 深度清理 |

部署构建默认使用 `build:ssr`（`WEB_BUILD_MODE=ssr`），也可以通过部署配置或构建参数切换为 `spa`。Docker 构建阶段会安装 Chromium 与中文字体相关依赖，用于模板页预渲染。

## 敏感文件与 .gitignore

以下部署相关敏感文件或生成目录已加入 `.gitignore`，**不要提交到 Git**：

- `deploy/web.env`、`deploy/web.env.local`：真实部署配置（ACR 地址 / 账号密码 / 服务器地址等）
- `deploy/server-assets/`：服务器初始化文件（Nginx 配置、证书、工具站点等）
- 证书目录：`certs/` 及相关 `.crt` / `.pem`
- `dist/`、`dist-ssr/`：构建产物
- `node_modules/`
- `.temp/`：预渲染临时数据
- 本地编辑器与系统文件

开源用户可以参考 `deploy/web.env.example` 与 `deploy/server-assets.example/` 自行准备配置。

# 🤝 开发规范与贡献指南

项目使用 Husky + lint-staged + commitlint + Commitizen 规范提交信息。为了通过提交校验，建议使用项目提供的提交命令，而不是随意编写 commit message。

大致流程如下：

```bash
git add .
npm run commit
git push
```

提交时会显示 Commitizen 交互界面，根据本次改动内容选择类型与描述。如果代码校验未通过，改动会被还原并存入 stash，需要执行以下命令恢复后重新修改：

```bash
git stash pop
```

其他约定：

- 开发前请先阅读相关目录结构和路由配置，确认不会破坏当前设计器、后台管理、预览导出与预渲染链路。
- 修改公共组件、store、接口或构建脚本后，至少运行 `pnpm build:spa` 与 `pnpm build:ssr` 验证。
- `src/components.d.ts`、`.eslintrc-auto-import.json` 等文件由 Vite 自动导入 / 组件自动注册插件更新，提交前检查变更是否合理。
- 合并请求统一提交到 `main` 分支。
- 发现并修复问题欢迎提交 PR：<https://github.com/Hacker233/resume-design/pulls>

# ❓ 常见问题

### 1. 运行 `pnpm dev` 报 Node 版本或依赖错误？

请确认 Node.js 版本满足 Vite 7 要求（Node 20.19+ / 22+），并重新执行 `pnpm install`。如果曾经用其他包管理器安装过依赖，建议先清理 `node_modules` 后使用 pnpm 重新安装。

### 2. `build:ssr` 预渲染失败怎么办？

预渲染需要本机有可执行的 Chromium / Chrome，并且能够访问 `PRERENDER_API_BASE`（默认 `https://maobucv.com`）。可以：

- 设置 `PUPPETEER_EXECUTABLE_PATH` 指向系统浏览器路径
- 设置 `PRERENDER_API_BASE` 指向可访问的测试 / 生产接口
- 检查网络、接口超时，适当调整 `PRERENDER_API_TIMEOUT`
- 仅需要 SPA 产物时改用 `pnpm build:spa`

### 3. 构建时内存不足？

Docker 构建中默认使用 Node 内存上限 4096MB，本地也可以设置：

```bash
NODE_OPTIONS=--max_old_space_size=4096 pnpm build:ssr
```

或运行 `pnpm fix-memory-limit`。

### 4. 为什么 `/designer`、`/legoDesigner` 访问后跳到了 `/resume`？

这些旧版设计器的用户端入口已经下线，但为了兼容历史链接，路由中保留了重定向。当前在线简历设计器入口为 `/designResume/:id`。

### 5. 为什么 `src/views/LegoDesigner/` 目录还存在？

积木编辑器 UI 已删除，但 `render/`、`widgets/`、`schema/index.ts`、`types/`、字体与共享工具仍被后台预览、`/legoPrintPdfPreview` 和当前设计器的图标选择器等使用，因此不能整目录删除。

### 6. 如何连接自己的后端？

修改对应环境文件中的 `VITE_SERVER_ADDRESS`，例如 `.env.development` 或 `.env.production`。部署环境需要同时确认 Nginx 对 `/huajian` 接口的反向代理配置。

### 7. 为什么模板页是 `.html` 静态页，而不是普通 SPA 页面？

模板详情页在 `build:ssr` 阶段通过 Puppeteer 预渲染为 `dist/template/template-*.html`，用于提升首屏速度与 SEO 收录。`src/main.ts` 会识别模板静态页并跳过 Vue 挂载。

### 8. 部署配置缺失或仍是占位符怎么办？

执行 `npm run deploy:init` 或运行 `npm run deploy` 后按菜单提示填写 `deploy/web.env`，并确保 `deploy/server-assets/` 中的 Nginx、证书、工具站点文件已准备好。详细说明见 [deploy/README.md](./deploy/README.md)。

# 🚟 项目交流

- **开放微信交流群**

添加开源作者微信：`LHQfighting`，备注【猫步简历】，进入猫步简历技术交流群。

- **知识星球学习社区**

此社区只开放给已获取猫步简历项目后端源代码的伙伴，社区内部会持续推送最新后端源码。后端源码具体获取方式可到猫步简历官网查看：[猫步简历](https://maobucv.com)

<p align="center">
    <img width="200" src="https://gitee.com/sharemore52/resume-design/raw/main/src/assets/images/vx.jpg">
    <img width="200" src="https://gitee.com/sharemore52/resume-design/raw/main/src/assets/images/xingqiu.jpg">
</p>

# 🚉 问题反馈

如果在使用猫步简历的过程中遇到问题，或者有好的想法、需求，都可以反馈给开源作者，作者将及时响应。

**反馈途径：**

1. 开放微信交流群直接询问
2. 直接提 [issue](https://github.com/Hacker233/resume-design/issues)（强烈建议）

# 🍜 License

- [MIT](https://opensource.org/licenses/MIT)

# 贡献者

<table>
<tr>
    <td align="center" style="word-wrap: break-word; width: 75.0; height: 75.0">
        <a href=https://github.com/Hacker233>
            <img src=https://avatars.githubusercontent.com/u/28037169?v=4 width="50;"  style="border-radius:50%;align-items:center;justify-content:center;overflow:hidden;padding-top:10px" alt=会飞的猪/>
            <br />
            <sub style="font-size:14px"><b>会飞的猪</b></sub>
        </a>
    </td>
    <td align="center" style="word-wrap: break-word; width: 75.0; height: 75.0">
        <a href=https://github.com/QC2168>
            <img src=https://avatars.githubusercontent.com/u/82024018?v=4 width="50;"  style="border-radius:50%;align-items:center;justify-content:center;overflow:hidden;padding-top:10px" alt=_island/>
            <br />
            <sub style="font-size:14px"><b>_island</b></sub>
        </a>
    </td>
    <td align="center" style="word-wrap: break-word; width: 75.0; height: 75.0">
        <a href=https://github.com/ynzy>
            <img src=https://avatars.githubusercontent.com/u/39397772?v=4 width="50;"  style="border-radius:50%;align-items:center;justify-content:center;overflow:hidden;padding-top:10px" alt=张雨凡/>
            <br />
            <sub style="font-size:14px"><b>张雨凡</b></sub>
        </a>
    </td>
    <td align="center" style="word-wrap: break-word; width: 75.0; height: 75.0">
        <a href=https://github.com/Ocean-H1>
            <img src=https://avatars.githubusercontent.com/u/74898523?v=4 width="50;"  style="border-radius:50%;align-items:center;justify-content:center;overflow:hidden;padding-top:10px" alt=Ocean Han/>
            <br />
            <sub style="font-size:14px"><b>Ocean Han</b></sub>
        </a>
    </td>
    <td align="center" style="word-wrap: break-word; width: 75.0; height: 75.0">
        <a href=https://github.com/yucheng514>
            <img src=https://avatars.githubusercontent.com/u/35727398?v=4 width="50;"  style="border-radius:50%;align-items:center;justify-content:center;overflow:hidden;padding-top:10px" alt=- luozha -/>
            <br />
            <sub style="font-size:14px"><b>- luozha -</b></sub>
        </a>
    </td>
    <td align="center" style="word-wrap: break-word; width: 75.0; height: 75.0">
        <a href=https://github.com/Hbisedm>
            <img src=https://avatars.githubusercontent.com/u/51397088?v=4 width="50;" style="border-radius:50%;align-items:center;justify-content:center;overflow:hidden;padding-top:10px" alt=Sam/>
            <br />
            <sub style="font-size:14px"><b>Sam</b></sub>
        </a>
    </td>
</tr>
</table>
