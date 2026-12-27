<p align=center><img width="240" src="./src/assets/images/logo-maobu.png" alt="猫步简历 Logo" /></p>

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
  <a href="./doc/mobile-adaptation.md"><b>📱 移动端适配</b></a> |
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
  - [图片 / 证书模块（会员专享）](#图片--证书模块会员专享)
  - [目录与数据流](#目录与数据流)
  - [模板与主题开发](#模板与主题开发)
- [📱 移动端适配](#-移动端适配)
- [🗑️ 旧版设计器清理说明](#-旧版设计器清理说明)
  - [已下线入口与重定向](#已下线入口与重定向)
  - [已删除内容](#已删除内容)
  - [积木功能彻底移除](#积木功能彻底移除)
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

当前主线已经完成设计器收敛、代码清理与移动端适配：

- **用户端保留一套在线简历设计器**：入口为 `/designResume/:id`，专注于简历模块配置、主题调整、实时预览与多格式导出。
- **模板与预览链路完整保留**：模板列表 `/resume`、模板详情、在线预览、PDF / PNG 导出以及后台模板管理继续可用。
- **旧版设计器入口已下线并重定向**：`/designer`、`/custom`、`/template` 等旧入口已下线并重定向到对应可用页面；旧积木入口 `/legoDesigner`、`/legoTemplateList`、`/postWorkSuccess`、`/person/legoCreate` 同样仅保留重定向。
- **积木创作功能已彻底移除**：用户端积木编辑器、后台积木管理页面、积木接口与导出链路、积木相关 store / API / 组件均已删除；当前设计器仍使用的图标、字体和简币工具已迁移到公共目录。
- **旧简历渲染栈继续兼容**：旧共享渲染栈仍被历史模板渲染、预览与导出链路使用，继续保留。
- **移动端完整适配**：公共页面、个人中心、会员、在线简历设计器、AI 弹窗与后台高频列表均支持手机和平板；响应式样式统一使用 `@media screen and (...)`，不污染打印与 PDF 导出。
- **PDF 导出更稳定**：内置 `Noto Sans KR` 韩文字体兜底，修复无韩文字体环境导出 PDF 缺字问题；打印时保持桌面布局，不应用移动端缩放。
- **图片 / 证书附件（会员专享）**：在线简历设计器新增「图片」分类与「图片 / 证书」模块，支持插入证书、证明材料、作品图片，可连续添加多张图片、填写图片说明，并通过样式面板调整图片宽高、填充方式、圆角、边框、对齐等样式；非会员 / 会员过期时显示会员专享提示并引导开通。
- **统一会员付费墙与支付后继续操作**：Markdown 导出、简币 / 开通会员弹窗、图片 / 证书模块、导航栏与会员页共用 `MembershipPaywallDialog` 付费墙；带后续回调的场景（如 Markdown 导出、简币不足确认后继续导出）在支付成功后页内刷新会员 / 简币 / 用户状态并自动继续原操作，不再强制刷新页面。统一权限层 `useMembershipAccess` 兼容永久会员与全站免费模式；到期前 7 天 / 过期后每日提醒并支持续费召回，会员页提供配置驱动套餐、订单入口与 FAQ。
- **站点合规展示**：全站页脚展示脱敏后的计算机软件著作权登记证书入口与缩略图，点击可弹窗查看大图；证书中的姓名、证书号、登记号、条形码与二维码已隐藏，原始 PDF 不进入网站仓库。
- **SEO 与获客能力完善**：新增岗位简历范文库（`/resume-examples`）与行业 / 岗位模板专题（`/resume-templates`），共约 489 个静态预渲染 SEO 页面；模板详情页增加相关模板推荐与 AI 诊断入口；AI 简历诊断新增本地免费基础体检、诊断分享海报与 SEO 内容区；`build:ssr` 同时预渲染模板详情页、SEO 页面与 `sitemap.html`，项目提供 Docker + Nginx + 阿里云 ACR 的一键部署与回滚脚本。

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
- [x] **图片 / 证书模块（会员专享）**：支持多图上传 / 替换 / 移除、图片说明、图片宽高与填充方式 / 圆角 / 边框 / 对齐 / 间距 / 透明度等样式设置；非会员或会员已过期时展示 VIP / 会员专享提示，未登录先引导登录
- [x] **PDF 导出兼容**：内置韩文字体 `Noto Sans KR` 兜底，响应式样式限定 `@media screen and (...)`，打印 / PDF 继续使用桌面布局

### 内容与资源

- [x] Word / PPT 简历模板浏览与下载
- [x] 软件分享、网站分享、网盘资源分享与详情页
- [x] 文章 / 资讯管理与详情页
- [x] 图片压缩工具
- [x] WebCode 页面
- [x] 友链申请、站点地图与友情链接
- [x] 积分简币体系与支付订单
- [x] 邮箱验证码登录注册、忘记密码、重置密码
- [x] 评论体系与历史评论兼容展示
- [x] 页脚计算机软件著作权登记证书展示（证书已脱敏，支持弹窗查看大图）

### 会员与付费转化

- [x] **统一付费墙**：`MembershipPaywallDialog` + `src/utils/membershipPaywall.ts`，支持月 / 年 / 永久套餐、推荐与最划算标签、单日成本、支付宝 / 微信支付与场景化文案；未登录先登录并同步会员状态，未开通时自动打开付费墙，已是会员则直接继续原操作
- [x] **支付后页内继续**：支付宝 / 微信二维码支付成功后刷新会员、简币与用户信息并自动执行原操作（如继续导出 Markdown、继续下载），移除强制刷新页面与刷新确认弹窗；二维码弹窗支持「我已支付，刷新状态」手动查单
- [x] **统一权限层**：`src/hooks/useMembershipAccess.ts` 提供 `isActiveMember` / `isAllFree` / `canUseMemberFeature` / `membershipStatus` / `requireMembership`；有效会员、永久会员或全站免费 / 纯净模式账号可用会员功能
- [x] **配置驱动权益与价格**：`src/config/membership.ts` 统一维护套餐元信息、权益矩阵、FAQ 与付费墙场景文案；会员页支持 `?plan=monthly|yearly|lifetime` 预选与 `?from=` 来源追踪
- [x] **会员页与服务**：状态化头部（未开通 / 有效 / 永久 / 已过期）、配置化套餐卡片、购买须知、权益对比、订单入口（`/person/personIntegral?tab=orderList`）、刷新会员状态、权益快捷入口与常见 FAQ
- [x] **到期提醒与转化埋点**：`MembershipExpiryNotice` 在到期前 7 天 / 过期后每日提醒一次，点击通知打开续费付费墙；`src/utils/membershipTracking.ts` 派发 `membership:track` CustomEvent 与 `dataLayer` 事件（会员页 / 付费墙曝光、套餐选择、发起支付、支付成功、到期提醒展示与点击）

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
- [x] 组织管理员独立后台（`/orgAdmin`）

### 移动端体验

- [x] **响应式布局**：手机 `<= 768px` 单列 / 双列卡片、平板 `769px ~ 1024px` 紧凑布局、桌面保持原有视觉与交互
- [x] **公共页面与个人中心**：首页、模板列表与详情、预览、登录注册、会员、个人中心等页面完成移动端适配
- [x] **在线简历设计器**：移动端编辑面板改为底部抽屉，工具栏、日期 / 样式弹窗、AI 诊断与润色弹窗适配小屏
- [x] **移动端交互细节**：底部提示条关闭后 7 天内不再弹出；客服二维码弹层、模板图片预览、模板卡片遮罩优化
- [x] **后台移动卡片**：`/admin` 与 `/orgAdmin` 共用移动端导航壳，高频列表切换为移动卡片，树形菜单与 Excel 预览保留横向滚动

### 工程化与兼容

- [x] **SEO 预渲染**：模板详情页（当前 112 个模板，实际数量以 `ssr-data/` 为准）、岗位简历范文页、行业 / 岗位模板专题页（共约 489 个程序化 SEO 页面）与 `sitemap.html` 构建时静态预渲染，并输出独立 meta / canonical / OG 与 JSON-LD 结构化数据
- [x] **AI 简历诊断获客**：本地规则免费基础体检（基本信息、结构、量化成果、动词表达、篇幅、JD 关键词匹配）、完整 AI 诊断报告、诊断分享海报下载与分享文案复制；首页首屏突出「免费 AI 诊断简历」入口
- [x] **首屏与资源优化**：字体使用 WOFF2，模板静态页跳过 Vue 挂载，图片优化与按需加载
- [x] **PDF 导出兼容**：响应式媒体查询统一限定 `screen`，打印 / PDF 不命中移动端缩放；内置韩文字体兜底
- [x] **一键部署**：Docker 多阶段构建、阿里云 ACR 推送、服务器容器更新与健康检查；`deploy:local` 一次完成本地 `build:ssr`、镜像推送与远程部署
- [x] **Template Studio 模板工厂**：12000 套主题预设（30 种版式 × 40 套配色 × 10 种字体风格）、31 个行业 / 76 个职业 / 5 档工作年限内容库、自动专属物料克隆、版式变化与视觉样式指纹去重、两阶段发布与自动部署；自动生成模板已兼容图片模块，模板包含 `Image_1` 时可自动克隆为 `Image_N`
- [x] **兼容保留**：旧共享渲染栈继续兼容历史模板预览与导出，积木创作功能已彻底移除
- [x] **规范提交**：commitlint + husky + lint-staged + commitizen

# 🎇 项目演示截图

> 以下截图均基于当前项目本地运行效果重新截取，图片保存在仓库 `doc/readme/` 目录中，不依赖外部图床。

### 桌面端

**网站首页：**
<p align=center><img src="./doc/readme/home-desktop.png" alt="网站首页 - 桌面端" /></p>

**模板列表：**
<p align=center><img src="./doc/readme/templates-desktop.png" alt="简历模板列表 - 桌面端" /></p>

**在线简历设计器：**
<p align=center><img src="./doc/readme/designer-desktop.png" alt="在线简历设计器 - 桌面端" /></p>

**AI 简历诊断：**
<p align=center><img src="./doc/readme/ai-diagnostic-desktop.png" alt="AI 简历诊断 - 桌面端" /></p>

**会员中心：**
<p align=center><img src="./doc/readme/membership-desktop.png" alt="会员中心 - 桌面端" /></p>

### 移动端

| 移动端首页 | 移动端模板列表 | 移动端简历编辑抽屉 |
| --- | --- | --- |
| <img src="./doc/readme/home-mobile.png" alt="移动端首页" width="220" /> | <img src="./doc/readme/templates-mobile.png" alt="移动端模板列表" width="220" /> | <img src="./doc/readme/designer-mobile.png" alt="移动端简历编辑抽屉" width="220" /> |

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
| `/word`、`/wordPreview/:id` | Word 模板列表与详情 |
| `/ppt`、`/pptPreview/:id` | PPT 模板列表与详情 |
| `/generateAiResume` | AI 智能简历生成 |
| `/aiDiagnosticCV` | AI 简历诊断（含免费简历基础体检、诊断分享海报与 SEO 内容区） |
| `/resume-examples`、`/resume-examples/:role/:level?` | 岗位简历范文库（76 个岗位 × 5 档经验，构建时预渲染） |
| `/resume-templates`、`/resume-templates/:industry/:role?` | 行业 / 岗位简历模板专题（构建时预渲染） |
| `/resumeService` | 简历定制服务 |
| `/imgCompress` | 图片压缩工具 |
| `/membership` | 会员充值（支持 `?plan=monthly\|yearly\|lifetime` 预选套餐与 `?from=` 来源追踪） |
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
- 字体资源使用 WOFF2，内置 `Noto Sans KR` 作为韩文兜底字体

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
2. **生成模板与 SEO 数据** `generate-templates`：先执行 `tools/seo/generate-seo-data.mjs` 生成 `src/static/seo/`（岗位简历范文与模板专题数据），再执行 `handleTemplateJson.js`，读取 `ssr-data/` 下的模板、Word、PPT 数据，生成 `public/static/templates.json`（含风格 / 用途 / 行业 / 岗位 / 封面 / 使用人数）、`words.json`、`ppt.json`、`public/sitemap.xml` 以及 `src/static/` 下的静态数据模块。
3. **生成预渲染数据** `generate:prerender-data`：执行 `generate-prerender-data.ts`，从后端接口获取友链、微信群等公开数据并生成静态页脚数据，写入 `.temp/prerender-data.json`。
4. **Vite 生产构建 + Puppeteer 预渲染**：执行 `vite build --mode ssr`，构建前端资源，并读取 `public/static/templates.json` 与 `src/static/seo/index.json`，用 Puppeteer 预渲染模板详情页、程序化 SEO 页面（`/resume-examples/**`、`/resume-templates/**`）、首页与 `sitemap.html`。

构建完成后的关键产物：

- `dist/index.html`：SPA 入口（构建后会注入静态页脚 / 首屏内容）
- `dist/template/template-*.html`：每个已发布简历模板的静态预渲染页
- `dist/resume-examples/**/index.html`：岗位简历范文静态预渲染页（76 个岗位 × 5 档经验）
- `dist/resume-templates/**/index.html`：行业 / 岗位简历模板专题静态预渲染页
- `dist/sitemap.html`：静态站点地图页面
- `dist/sitemap.xml`：由 `handleTemplateJson.js` 生成的站点地图 XML（已收录程序化 SEO 页面）
- `dist/static/`：JS、CSS、字体、图片等静态资源
- `.temp/prerender-data.json`：构建过程生成的预渲染数据（已 gitignore）

## npm scripts 一览

| 脚本 | 说明 |
| --- | --- |
| `pnpm dev` | 启动 Vite 开发服务器 |
| `pnpm build` / `pnpm build:ssr` | 完整生产构建与预渲染 |
| `pnpm build:spa` | 纯 SPA 构建 |
| `pnpm generate-templates` | 生成 SEO 数据并根据 `ssr-data/` 生成模板列表 JSON、静态数据模块与 `sitemap.xml` |
| `pnpm seo:generate` | 单独生成 `src/static/seo/`（岗位简历范文与模板专题数据） |
| `pnpm generate:prerender-data` | 生成 `.temp/prerender-data.json` |
| `pnpm preview` / `pnpm preview:dist` / `pnpm preview:dev` | 预览构建结果 |
| `pnpm eslint` | 运行 ESLint 并自动修复 `src` 下的 JS / Vue 文件 |
| `pnpm prettier` | 使用 Prettier 格式化项目文件 |
| `pnpm commit` | 使用 Commitizen 生成规范提交信息 |
| `pnpm fix-memory-limit` | 调整构建内存上限 |
| `pnpm template:studio` | Template Studio 模板生成器（交互式向导 / 命令行预设生成） |
| `pnpm template:studio:verify` | Template Studio 静态自检（预设、模板完整性、物料、缩略图、字体、内容库等） |
| `pnpm template:studio:verify:runtime` | 静态自检 + 浏览器运行时自检（全部版式渲染、显隐开关、字体加载、PDF 冒烟） |
| `pnpm deploy` | 交互式一键部署（详见部署章节） |
| `pnpm deploy:init` | 初始化 / 修改 `deploy/web.env` |
| `pnpm deploy:build` | 构建前端 Docker 镜像并推送到 ACR |
| `pnpm deploy:local` | 本地构建并部署到远程服务器 |
| `pnpm deploy:remote` / `pnpm deploy:remote-build` | 远程服务器拉取镜像部署 / 远程服务器构建部署 |
| `pnpm deploy:status` / `pnpm deploy:rollback` / `pnpm deploy:clean` | 查看状态日志 / 回滚版本 / 清理旧镜像容器 |

## 预渲染与 SEO

项目针对搜索引擎做了以下处理：

- 使用 `@vueuse/head` 和 `src/config/seo.ts` 统一管理页面标题、关键词与描述；`src/utils/seo.ts` 提供 `useSeoHead` 统一输出 title / description / canonical / OG / JSON-LD。
- **程序化 SEO 页面**：`tools/seo/generate-seo-data.mjs` 基于行业职业内容库生成 `src/static/seo/`，提供 `/resume-examples/` 岗位简历范文（76 个岗位 × 5 档经验）与 `/resume-templates/` 行业 / 岗位模板专题；每页包含独立 meta、canonical、BreadcrumbList / FAQPage / Article / ItemList 等结构化数据与相关内链，并在 `build:ssr` 中静态预渲染为 `dist/**/index.html`。
- `build:ssr` 构建时，通过 Puppeteer 将每个已发布模板渲染为 `dist/template/template-*.html`，页面内包含模板标题、描述、关键词、模板内容、相关模板推荐、AI 诊断入口与页脚友链等静态 HTML。
- `public/static/templates.json` 与 `src/static/templates.ts` 等构建数据会被模板列表页、站点地图和预渲染流程复用。
- `src/main.ts` 会检测 `__PRERENDER_INJECTED` 和 `.html` 模板静态页；模板静态页不会重复挂载 Vue 应用，避免预渲染内容被覆盖或闪烁。

预渲染依赖本机可执行的 Chromium / Chrome，并默认需要访问 `https://maobucv.com`。在 Docker 或自定义本地环境中可以通过 `PUPPETEER_EXECUTABLE_PATH` 指定系统浏览器路径，或通过 `PRERENDER_API_BASE` 指向测试 / 生产接口。

> `ssr-data/` 是 `generate-templates` 与模板预渲染的数据源；如果线上模板有新增或变更，需要同步更新其中的模板 / Word / PPT JSON 数据后再构建，否则生成的模板列表、静态模板页和 `sitemap.xml` 仍是旧数据。

## 构建产物检查

完整构建后建议至少检查以下内容：

- `dist/template/template-*.html` 数量与当前已发布模板数量一致（当前为 112 个，实际以 `ssr-data/` 为准）
- 每个模板页均包含模板 ID、简历渲染区域、模块内容、相关模板推荐与友链，且不包含接口错误提示
- `dist/resume-examples/**/index.html` 与 `dist/resume-templates/**/index.html` 数量完整（约 489 个 SEO 页面），包含 H1、JSON-LD 结构化数据与预渲染内容
- `dist/index.html` 与 `dist/sitemap.html` 中的友链正常
- `dist/sitemap.xml` 已收录 `/resume-examples/`、`/resume-templates/` 及各岗位范文 / 行业模板专题链接
- 产物中包含 WOFF2 字体，且包含 `NotoSansKR-*.woff2` 韩文兜底字体
- 产物中没有意外生成 `.map`、`.gz`、`.ttf` 等不需要的文件（按项目压缩配置确认）
- 首页、`/resume`、`/designResume/:id`、`/sitemap` 等关键页面可正常访问；报告与构建日志显示 `Prerender validation passed`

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
├── doc/                        // 相关文档（mobile-adaptation.md、readme/ 演示截图等）
├── public/                     // 公共静态资源（favicon、iconfont、静态 JSON 等）
├── ssr-data/                   // 预渲染使用的模板 / Word / PPT 数据
├── src
│   ├── App.vue
│   ├── assets/                 // 图片、字体等静态资源（含 Noto Sans KR 韩文字体）
│   ├── components/             // 全局公共组件（含 AdminLayout、MobileDesktopTip、PreviewImage 等）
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
│   ├── static/                 // 构建生成的静态数据（模板列表与 seo/ 岗位范文、专题数据）
│   ├── store/                  // Pinia 全局状态管理
│   ├── style/                  // 公共样式与 src/style/mobile/ 移动端分层样式
│   ├── template/               // 旧共享渲染栈：模板渲染（保留兼容）
│   ├── utils/                  // 公共工具函数（SEO head / 简历基础体检 / 分享海报 / PDF 导出 / 字体兜底 / 响应式判断等）
│   └── views
│       ├── index/              // 网站首页
│       ├── resumeList/         // 简历模板列表
│       ├── resumeContent/      // 简历模板详情
│       ├── seo/                // 程序化 SEO 落地页（岗位简历范文、行业/岗位模板专题）
│       ├── designerResume/     // 当前在线简历设计器
│       ├── createTemplate/     // 设计器公共组件、模板编辑与预览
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
├── tools/                      // Template Studio 模板生成器与 tools/seo 程序化 SEO 数据生成脚本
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

- 按简历模块配置数据（教育经历、工作经历、项目经历、技能、自定义模块、图片 / 证书等）
- 主题配置：字体、颜色、背景、间距、页面尺寸、模块样式等
- 图片 / 证书模块（会员专享）：支持上传证书、证明材料、作品图片，可多图排列、填写图片说明，并在样式面板中调整图片宽高、填充方式、圆角、边框、间距、透明度和说明文字样式；非会员 / 会员过期时显示会员专享提示并引导开通
- 多页管理与实时预览
- 预览弹窗、独立预览页
- 导出 PDF / PNG：导出过程带进度提示，生成结果通过浏览器下载；预览弹窗支持取消等待、失败重试与移动端自适应预览
- 导出 Markdown / JSON 数据，支持 AI JSON 转 Markdown
- 支持内置韩文字体兜底，导出中文 / 韩文简历时避免出现缺字
- 移动端适配：编辑面板改为底部抽屉，工具栏、日期范围、样式 popover 与 AI 诊断 / 润色弹窗针对小屏重新排版
- 模板创建与后台审核：管理员通过 `/createTemplate` 以及后台模板管理维护模板

### 图片 / 证书模块（会员专享）

1. 在模板设计器或个人简历设计器的物料面板中选择「图片」分类，添加「图片/证书」模块；个人简历设计器也可通过「快速添加模块」选择「图片」
2. 在右侧「图片」列表中上传 / 替换 / 移除图片，支持继续「新增一项」添加多张图片，并可填写每张图片的说明文字
3. 打开模块「样式设置」：
   - 「图片样式」可调整图片宽度、高度、填充方式（contain / cover 等）、圆角、边框、内外边距、旋转与透明度
   - 「图片说明样式」可调整说明文字的字号、粗细、颜色、行距、字间距、对齐方式与背景
4. 图片支持 `jpg / jpeg / png / gif`，单张不超过 3M；模板预览、简历预览和导出模式下会隐藏未上传图片的编辑占位提示
5. 权限规则：有效会员、全站免费 / 纯净模式账号可用；非会员 / 会员已过期时，分类与缩略图显示 VIP / 会员专享标识，添加、拖拽、快速添加、复制图片模块、上传 / 替换 / 移除图片、新增图片项、调整图片样式都会提示开通会员，未登录用户先引导登录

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
- 快速生成新模板（Template Studio）：
  - 直接运行 `npm run template:studio` 进入交互式向导，或使用命令行参数；第 6 步只配置本地输出（默认生成全新专属物料 → 渲染预览图 → 默认输出目录），生成阶段不会上传线上，本地生成完成后打印 `preview.html` 本地预览路径与发布方式；验证满意后通过向导菜单 `5. 发布本地已生成模板包（验证后上线）` 或 `--publish-existing <outDir|latest>` 上线。
  - 每次生成默认会为模板克隆一套全新专属物料组件（Vue 组件 + schema + customCss + 缩略图 + 自动注册，写入 `src/views/createTemplate/designer/`，详见 `materials.json`），加 `--reuse-materials` 可复用现有物料只生成模板 JSON；自动创建流程已兼容新增的 `image` 图片模块，模板包含 `Image_1` 时会自动克隆为 `Image_N` 并完成注册与完整性校验。
  - 预设与命令行：`npm run template:studio -- --list` 查看 12000 套预设（30 种版式 × 40 套配色 × 10 种字体风格，含表格风 `table-grid`、13 个新物料的 `songlan-material` 等版式）；`npm run template:studio -- --preset songlan-material-pine-songti --out doc/templates/my-template` 生成完整模板包。
  - 内容库与版式变化：`--list-contents` 查看行业职业内容库（31 个行业 / 76 个职业 / 5 档年限，共 380 种内容组合；对标 BOSS 直聘 / 智联招聘补充 30+ 所院校、城市 / 行业薪资、66 个职业资格证书与语言能力、部门 / 公司行业 / 规模、求职状态与到岗时间、项目角色 / 链接、作品链接及 `content_profile` 职业画像）；支持 `--content-role <职业> --content-years <年限>`、`--content <file>`；生成时按预设组合自动应用版式变化（双栏侧栏左右镜像 / 宽度调整、单栏模块顺序调整），并同时校验完整指纹与视觉样式指纹，重复时自动偏移主题色生成变体。
  - 预览与封面刷新：生成时用 2x 设备像素比渲染 `preview.png` 与 600×800 `cover.png`；可用 `--refresh-preview <outDir>` 重新渲染已有模板的预览图 / 封面 / `preview.html`，`--refresh-thumbnails <outDir>` 重新渲染新物料缩略图，`--upload-cover` 可将刷新后的封面覆盖上传到已发布模板的原 MinIO 路径。
  - 两阶段发布与自动部署：`--publish-existing <outDir|latest>` 先发布模板到 MinIO / MongoDB / 同步 `ssr-data/resume.templates.json`，含新物料时可通过 `--deploy-frontend` 或菜单 5 自动执行 `npm run deploy:local`（内部执行 `build:ssr`、校验 `dist`、打包推送镜像并远程部署前端），无需在发布时额外单独本地打包；也保留 `--publish` 生成时直接发布（新物料需先部署前端，或加 `--allow-unpublished-materials`）。
  - 自检：`npm run template:studio:verify`（静态 10 项）/ `npm run template:studio:verify:runtime`（完整 14 项，含行业职业内容库校验、真实浏览器渲染全部版式、表格显隐动态测试、字体加载与 PDF 冒烟），详见 [tools/template-studio/README.md](./tools/template-studio/README.md)。

# 📱 移动端适配

项目已针对手机与平板完成响应式适配，断点约定如下：

| 设备 | 宽度 | 布局策略 |
| --- | --- | --- |
| 手机 | `<= 768px` | 单列 / 双列卡片、底部抽屉、紧凑弹窗 |
| 平板 | `769px ~ 1024px` | 折叠导航、紧凑布局 |
| 桌面 | `> 1024px` | 保持原有桌面视觉与交互 |

### 适配范围

- **公共页面**：首页、模板列表、模板详情、简历预览、Footer、登录注册、会员、内容分享等页面
- **个人中心与设计器**：个人中心列表、在线简历设计器（底部编辑抽屉、工具栏、日期 / 样式弹窗、AI 简历诊断与润色弹窗、PDF 预览弹窗）
- **后台管理**：`/admin` 与 `/orgAdmin` 共用移动端导航壳；高频列表切换为移动卡片，复杂树形表格与 Excel 预览保留横向滚动
- **移动端交互**：
  - “建议在电脑端访问”改为底部提示条，点击关闭后 7 天内不再重复弹出，超期后再次进入网站会重新提示
  - 模板卡片遮罩仅在桌面端 hover 显示，触屏端保留右上角预览入口
  - 模板图片预览按视口自适应，完整显示不裁切，点击遮罩或关闭按钮均可关闭
  - 客服二维码弹层改为三列网格布局，移动端自动收窄

### 工程约定

- 移动端样式入口为 `src/style/mobile.scss`，按模块拆分在 `src/style/mobile/`；页面专属样式优先留在对应页面或组件内。
- JS 视口判断统一使用 `src/utils/responsive.ts` 中的 `isMobileViewport()` 与 `isCompactViewport()`。
- 不引入第二套 UI 库，不做全局 `px-to-vw`，桌面端 `> 1024px` 视觉与功能保持不变。
- 所有响应式宽度媒体查询必须写成 `@media screen and (...)`，否则 A4 打印宽度下可能命中移动端样式，导致 PDF 缩放或裁切。
- 详细规范、目录职责与测试清单见 [doc/mobile-adaptation.md](./doc/mobile-adaptation.md)。

### PDF / 打印字体

- 打印 / PDF 使用桌面布局，移动端缩放、隐藏等样式仅作用于屏幕。
- 简历渲染页的字体栈统一通过 `src/utils/font.ts` 追加 `Noto Sans KR` 兜底，字体文件位于 `src/assets/font/koreanFont.css` 及同目录 WOFF2 文件，避免服务端缺少韩文字体时导出 PDF 出现方框或缺字。
- 修改字体或导出逻辑后，建议同时验证桌面端预览、移动端预览、`/resumePreview` 打印页及实际导出的 PDF 字体嵌入情况。

# 🗑️ 旧版设计器清理说明

项目已完成旧设计器清理与积木创作功能彻底移除，目的是收敛用户端入口、移除冗余编辑器代码和专用资源，降低维护成本与构建体积，同时确保当前在线简历设计器、旧共享渲染栈和 SEO 预渲染不受影响。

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
- 积木编辑器主页面、专用目录、专用 hooks、截图、背景图、字体源文件与旧工具
- 用户端积木页面：`src/views/legoTemplateList/`、`src/views/person/legoCreate/`
- 积木渲染页面、widgets、schema、types、hooks：整个 `src/views/LegoDesigner/`
- 积木相关 store 与接口封装：`src/store/lego.ts`、`src/http/api/lego.ts`
- 后台积木管理页面：`src/views/admin/legoManage/` 及 `/admin/legoCategory`、`/admin/legoTemplateListManage`、`/admin/legoUserTemplateList` 路由
- 积木打印页 `/legoPrintPdfPreview` 及其路由
- 首页未使用的积木介绍组件 `LegoDesignIntroduce.vue` 及 `lego-index` 图片
- 旧设计器中已无引用的 API 封装与旧导出方法

## 积木功能彻底移除

- **前端**：已删除 `src/views/LegoDesigner/`、`src/views/admin/legoManage/`、`src/store/lego.ts`、`src/http/api/lego.ts`、`/legoPrintPdfPreview` 与后台积木管理路由；评论类型下拉项与 `commentType.legoTemplate` 字典项已移除，评论列表对历史未知类型做了兜底展示。
- **后端**：已删除 `legoPrint`、`legoCategory`、`legoTemplate`、`legoUserResume` 模块及其控制器、服务、Schema 和接口，包括 `/huajian/legoPdf/*`、`/huajian/lego/*`、`/huajian/legoTemplate[/*]`、`/huajian/legoCategory/*` 与 `unauth` 中的积木公开接口；导出计费中的 `lego` 场景、积木计费类型 `5/6` 与导出任务中的积木校验一并清理。
- **共享能力迁移**：当前设计器仍使用的字体已迁移到 `src/assets/font/designerFont.css` 与同目录 WOFF2 文件；`IconSelectPop` 改为引用 `src/views/createTemplate/designer/setters/utils/iconfont.ts`；`getIntegralPayNumber` 已迁移到 `src/utils/integral.ts`。
- **历史数据**：后端启动时会自动清理历史数据库中的积木后台菜单与 `5/6` 计费配置；历史 `LegoUserResume`、`LegoTemplate`、`Legocategory` 集合及旧积木评论数据不会自动删除，如确认不再需要可手动清理数据库。
- **旧地址兼容**：`/legoDesigner`、`/legoTemplateList`、`/postWorkSuccess`、`/person/legoCreate` 仅保留路由重定向到可用页面，不再加载任何积木功能。

## 为什么保留旧共享渲染栈

`src/template/`、`src/material/`、`src/options/`、`src/schema/` 以及相关 store、工具仍被历史简历模板渲染、`/pdfPreview`、`/online/:id`、`/resumePreview`、`/outResumePreview` 等链路使用，因此这些代码采取“下线用户端入口、保留底层渲染能力”的策略，而不是整目录删除。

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

组织管理员拥有独立后台 `/orgAdmin`，包含组织面板、用户列表、简历模板、支付订单、易支付记录等页面。

后台页面位于 `src/views/admin/` 与 `src/views/orgAdmin/`，接口封装位于 `src/http/api/`。

移动端说明：

- `/admin` 与 `/orgAdmin` 共用 `src/components/AdminLayout/AdminLayout.vue` 抽屉导航壳。
- 高频后台列表在 `<= 768px` 下切换为移动卡片（桌面表格隐藏），新增列表字段时需同步维护桌面表格与移动卡片。
- 菜单管理等复杂树形表格、导入会员 Excel 预览保留横向滚动，不强改为卡片。
- 列表筛选区、编辑 / 新增弹窗、日期范围选择器在移动端已做紧凑布局与 `append-to-body` 处理。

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

部署构建默认使用 `build:ssr`（`WEB_BUILD_MODE=ssr`），也可以通过部署配置或构建参数切换为 `spa`。Docker 构建阶段会安装 Chromium 用于模板页预渲染；简历使用的韩文兜底字体 `Noto Sans KR` 随前端静态资源打包，导出 PDF 时不依赖服务器系统韩文字体。
 
### Vercel 部署

仓库根目录已提供 `vercel.json`：

- 使用 `pnpm@10.30.3`（`package.json` 的 `packageManager` 字段，配合 `pnpm-lock.yaml`）安装依赖；
- 构建命令使用 `pnpm build:spa`，不执行需要无头浏览器和远程接口的 SSR 预渲染；
- `scripts/postinstall.cjs` 在 `VERCEL` 环境下跳过 `husky install` 与 Puppeteer Chrome 下载；
- 配置 SPA 路由重写到 `index.html`，保证 `/resume`、`/designResume/:id` 等前端路由可直接访问；
- `vite.config.ts` 在检测到 `VERCEL` 环境时会自动跳过 SSR 预渲染（即使控制台把构建命令改回 `pnpm build` / `pnpm build:ssr` 也会正常输出 SPA 产物）。

如果 Vercel 控制台手动覆盖了 Build Command，请改为 `pnpm build:spa` 或清空恢复默认；否则 Vercel 构建可能因 Puppeteer / 远程接口失败。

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

### 5. 积木创作功能还在吗？

已彻底移除。`src/views/LegoDesigner/`、`src/views/admin/legoManage/`、前后端积木接口与导出链路均已删除；旧入口仅保留跳转到 `/resume` 或 `/person/myResume` 的重定向。当前设计器仍使用的字体、图标列表与简币查询工具已迁移到公共目录。

### 6. 如何连接自己的后端？

修改对应环境文件中的 `VITE_SERVER_ADDRESS`，例如 `.env.development` 或 `.env.production`。部署环境需要同时确认 Nginx 对 `/huajian` 接口的反向代理配置。

### 7. 为什么模板页是 `.html` 静态页，而不是普通 SPA 页面？

模板详情页在 `build:ssr` 阶段通过 Puppeteer 预渲染为 `dist/template/template-*.html`，用于提升首屏速度与 SEO 收录。`src/main.ts` 会识别模板静态页并跳过 Vue 挂载。

### 8. 部署配置缺失或仍是占位符怎么办？

执行 `npm run deploy:init` 或运行 `npm run deploy` 后按菜单提示填写 `deploy/web.env`，并确保 `deploy/server-assets/` 中的 Nginx、证书、工具站点文件已准备好。详细说明见 [deploy/README.md](./deploy/README.md)。

### 9. 移动端“建议在电脑端访问”为什么关闭后不再弹出？

移动端提示条关闭后会把过期时间写入浏览器 `localStorage` 的 `mobileDesktopTipSuppressedUntil` 字段，默认 7 天内不再显示；超过 7 天后再次进入网站会重新提示。如需重新测试，可清除该字段或调整 `src/components/MobileDesktopTip/MobileDesktopTip.vue` 中的 `TIP_COOLDOWN`。

### 10. 导出 PDF 时韩文缺字，或移动端样式串到打印布局怎么办？

- 简历字体栈已通过 `src/utils/font.ts` 统一追加内置 `Noto Sans KR` 韩文字体兜底；请确认构建产物中包含 `NotoSansKR-*.woff2`，且没有覆盖简历渲染使用的字体栈。
- 所有响应式宽度媒体查询必须写成 `@media screen and (...)`。如果误写成普通 `@media (max-width: ...)`，A4 打印宽度（约 794 CSS px）可能命中移动端样式，导致导出的 PDF 被缩放、裁切或布局错乱。
- 可参考 [doc/mobile-adaptation.md](./doc/mobile-adaptation.md) 的验证清单，分别检查桌面端、移动端、`/resumePreview` 打印页和实际导出的 PDF。

### 11. 图片 / 证书模块为什么无法添加或上传图片？

图片模块为会员专享功能：需要有效会员（含永久会员），或账号属于全站免费 / 纯净模式，统一由 `useMembershipAccess` 判断。非会员 / 会员已过期时，左侧「图片」分类显示 `VIP`、缩略图显示「会员专享」，点击或拖拽添加、快速添加、复制模块、上传 / 替换 / 移除图片、新增图片项及调整图片样式都会打开统一会员付费墙（未登录用户先引导登录；支付成功后会员权益立即生效，返回当前页面重新操作即可）。上传支持 jpg / jpeg / png / gif，单张不超过 3M。

### 12. 图片尺寸和图片说明样式在哪里调整？

选中图片模块后打开「样式设置」：在「图片样式」中调整宽度、高度、填充方式、圆角、边框、内外边距、旋转和透明度；在「图片说明样式」中调整说明文字的字号、粗细、颜色、行距、字间距、对齐方式和背景。说明文字对齐已兼容样式面板的 `justifyContent → textAlign` 映射，修改可实时预览。

### 13. 支付成功后会员状态没更新，或如何查看订单？

- 支付成功后前端会自动在页内刷新会员、简币与用户信息并继续原操作，不会强制刷新整页；若第三方支付回调有延迟，可在支付宝 / 微信二维码弹窗点击「我已支付，刷新状态」，或在 `/membership` 点击「刷新会员状态」。
- 订单记录入口：`/membership` 的「查看我的订单」或个人中心 → 我的资产 → 订单信息（`/person/personIntegral?tab=orderList`）；若扣款成功但权益未到账，请保留订单号联系客服处理。
- 退款 / 权限校验 / 支付金额与回调幂等需由后端最终校验，前端付费墙与会员状态仅作为交互与展示层保护。

# 🚟 项目交流

- **开放微信交流群**

添加开源作者微信：`LHQfighting`，备注【猫步简历】，进入猫步简历技术交流群。

<p align="center">
    <img width="200" src="./src/assets/images/vx.jpg" alt="添加作者微信">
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
            <img src=https://avatars.githubusercontent.com/u/51397088?v=4 width="50;"  style="border-radius:50%;align-items:center;justify-content:center;overflow:hidden;padding-top:10px" alt=Sam/>
            <br />
            <sub style="font-size:14px"><b>Sam</b></sub>
        </a>
    </td>
</tr>
</table>
