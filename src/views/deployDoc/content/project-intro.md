猫步简历（resume-design）是一套开源免费、AI 驱动的在线简历制作平台，采用前后端分离架构：

- **前端**：`resume-design`，基于 Vue 3 + TypeScript + Vite + Element Plus + Pinia，负责简历编辑、模板展示、AI 交互、个人中心与管理后台。
- **后端**：`resume-server`，基于 NestJS + MongoDB + MinIO + Puppeteer，提供用户、简历、模板、AI、支付、文章、上传、导出与源码授权等 API。

## 当前版本能做什么

### 简历制作

- 在线简历设计器：模板选择、模块配置、主题调整、实时预览与多页管理
- 多格式导出：PDF、PNG、Markdown、JSON
- 简历模板、Word 模板、PPT 模板的浏览、下载与后台管理
- 图片 / 证书模块（会员专享）与统一会员付费墙
- AI 简历生成、AI 简历诊断、AI 润色与 AI 优化日志

### 内容与 SEO

- **原生文章模块 `/articles/`**：不再依赖 WordPress，支持分类、标签、搜索、详情目录、相关阅读与移动端适配
- **每日定时 AI 文章**：后台配置模型后，每天定时生成并发布 SEO 文章，也支持后台手动生成草稿或发布
- **SEO 能力**：动态 title / description / keywords、canonical、Open Graph、JSON-LD、动态文章 sitemap、`robots.txt` 与预渲染页面
- 岗位简历范文库、行业 / 岗位模板专题、全站导航页与静态 sitemap

### 商业化与授权

- 会员套餐、简币、积分消费与统一支付订单
- 源码授权与交付中心：版本发布、部署授权令牌、授权记录、邮件交付与升级抵扣
- 源码部署运行时授权保护：启动校验、请求校验与周期复检

### 后台与管理

- 管理面板、用户管理、模板管理、简历管理、Word / PPT 模板、文章管理、AI 模型管理、简币管理、支付与授权
- 文章管理支持 SEO 字段、发布状态、AI 文章生成与来源筛选

## 项目组成

| 项目 | 目录 | 默认端口 | 说明 |
| --- | --- | --- | --- |
| 前端 | `resume-design` | `8888`（本地开发） | Vite 开发服务、SPA / SSR 构建与静态部署 |
| 后端 | `resume-server` | `3399` | NestJS API，统一前缀 `/huajian` |
| 数据库 | MongoDB | `27017` | 用户、简历、文章、订单、授权等业务数据 |
| 对象存储 | MinIO | `9000` | 简历图片、模板封面、导出文件、文章图片等 |

## 推荐阅读顺序

1. [本地开发环境搭建](/deployDoc/local-development)
2. [环境变量配置说明](/deployDoc/environment-variables)
3. [AI 功能与模型配置](/deployDoc/ai-configuration)
4. [原生文章与 SEO 系统](/deployDoc/article-module)
5. [前端构建与预渲染](/deployDoc/frontend-build)
6. [Docker 与服务器部署](/deployDoc/deployment-guide)
7. [常见问题排查](/deployDoc/faq)

## 文档说明

本页文档随项目代码维护，内容对应 2026 年 12 月版本。若你的部署版本较早，建议先查看仓库中的 `changelog.md` 与 `deploy/README.md`，再按本文档逐步升级。
