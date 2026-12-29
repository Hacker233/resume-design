本文介绍如何在本地分别启动猫步简历前端与后端，用于开发、调试或二次开发。

## 环境要求

| 工具 | 版本建议 | 说明 |
| --- | --- | --- |
| Node.js | 前端 `20.19+` 或 `22.12+`；后端 `18+`（建议 20 / 22） | 前端 Vite 7 对 Node 版本有要求 |
| pnpm | 最新稳定版 | 前端推荐使用 pnpm，也兼容 npm / yarn |
| Git | 最新稳定版 | 拉取代码与提交改动 |
| MongoDB | 4.4+（推荐 6 / 7） | 本地可使用已有实例或 Docker |
| MinIO | 最新稳定版 | 用于上传图片、模板封面与导出文件 |
| Chrome / Chromium | 可选 | 前端 `build:ssr` 预渲染、后端 PDF / PNG 导出需要 |

## 拉取代码

```bash
git clone https://github.com/Hacker233/resume-design.git
cd resume-design
```

后端仓库单独维护，目录通常与前端同级，例如 `resume-server`。

## 启动后端

### 1. 安装依赖

```bash
cd resume-server
npm install
```

### 2. 准备配置

后端会按以下顺序加载环境变量：

1. 项目根目录 `.env`
2. `deploy/server.env`（存在时覆盖 `.env`）
3. 系统环境变量

本地开发最少需要配置：

- MongoDB：`DB_HOST`、`DB_PORT`、`DB_NAME`、`DB_USER`、`DB_PASS`、`DB_AUTH_SOURCE`
- MinIO：`MINIO_ENDPOINT`、`MINIO_PORT`、`MINIO_USE_SSL`、`MINIO_ROOT_USER`、`MINIO_ROOT_PASSWORD`
- 站点与登录：`HOST_URL`、`JWT_SECRET`
- 源码部署授权：`SOURCE_LICENSE_TOKEN`（或放置 `config/source-license.lic`）

可以从 `deploy/server.env.example` 复制生成 `deploy/server.env`，再填写真实值。**不要把 `deploy/server.env` 提交到 Git。**

### 3. 启动开发服务

```bash
npm run start:dev
```

启动成功后 API 地址为 `http://localhost:3399/huajian`。

### 4. 常用后端命令

```bash
npm run build        # 编译 TypeScript 到 dist
npm run start:prod   # 以生产模式运行编译产物
npm run start:debug  # 调试模式启动
```

## 启动前端

### 1. 安装依赖

```bash
cd resume-design
pnpm install
```

`postinstall` 会尝试安装 Husky Git hooks 并通过 Puppeteer 下载 Chrome；若网络受限，可以忽略 Chrome 下载失败，改用系统已有浏览器。

### 2. 检查代理地址

本地开发默认读取 `.env.development`：

```env
VITE_SERVER_ADDRESS=http://localhost:3399
```

如果后端不在 `3399` 端口，修改 `.env.development` 中的 `VITE_SERVER_ADDRESS` 即可。

### 3. 启动开发服务

```bash
pnpm dev
```

按终端输出地址访问前端，一般为 `http://localhost:8888`。

## 验证是否启动成功

1. 访问 `http://localhost:8888`，页面正常加载且能获取站点配置。
2. 调用后端公开接口，例如：

```bash
curl http://localhost:3399/huajian/article/public/list?page=1&limit=2
```

3. 访问 `/articles/`、`/deployDoc`、`/resume` 等页面确认路由与接口正常。

## 本地目录说明

```text
resume-design/                 前端项目
  src/views/deployDoc/         项目文档页面与 Markdown 文档内容
  src/views/articles/          原生文章模块
  src/views/admin/             管理后台页面
  deploy/                      前端部署说明与模板
resume-server/                 后端项目
  src/article/                 文章、SEO 与 AI 写稿服务
  src/sourceLicense/           源码授权与交付
  src/runtimeLicense/          部署运行时授权校验
  deploy/                      后端部署脚本、Compose 与文档
  scripts/                     迁移、导入等运维脚本
```

## 常见启动问题

- **端口被占用**：确认 `3399`、`8888` 端口没有被其他进程占用。
- **后端启动后立即退出**：优先检查 `deploy/server.env` 是否缺失或仍有占位符，尤其是 MongoDB、MinIO、`SOURCE_LICENSE_TOKEN`。
- **接口 401 / 403**：确认前端保存的登录令牌未过期，账号具备对应角色权限。
- **图片或上传失败**：检查 MinIO 连接配置、桶是否创建以及 `MINIO_USE_SSL` 与证书是否匹配。
- **预渲染失败**：确认本机存在可用的 Chrome / Chromium，并检查 `PRERENDER_API_BASE` 是否可访问。
