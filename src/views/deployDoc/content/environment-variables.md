猫步简历前端与后端分别使用不同的环境变量文件。真实密码与密钥只保存在本机或服务器，禁止提交到 Git。

## 变量加载说明

后端配置集中在 `resume-server/deploy/server.env`（模板为 `deploy/server.env.example`）。本地开发时 `src/config.ts` 会读取根目录 `.env`，并加载 `deploy/server.env`；Docker 部署时由 Compose 的 `env_file` / `--env-file` 注入。真实密码与密钥只保存在本机或服务器，禁止提交到 Git。

## 前端环境变量

前端变量位于 `resume-design` 根目录：

| 文件 | 用途 |
| --- | --- |
| `.env.development` | 本地开发环境，默认连接 `http://localhost:3399` |
| `.env.production` | 生产环境通用配置，默认连接 `https://maobucv.com` |
| `.env.spa` | SPA 构建模式 |
| `.env.ssr` | SSR / 预渲染构建模式 |

常用变量：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `VITE_SERVER_ADDRESS` | 开发 `http://localhost:3399`；生产 `https://maobucv.com` | 后端 API 地址 |
| `VITE_PUBLIC_PATH` | `/` | 静态资源公共路径 |
| `VITE_OUTPUT_DIR` | `dist` | 构建输出目录 |
| `VITE_BUILD_COMPRESS` | `none` | `gzip`、`brotli` 或 `none` |
| `PRERENDER_API_BASE` | `https://maobucv.com` | 生成预渲染数据时访问的后端地址 |
| `PRERENDER_API_TIMEOUT` | `15000` | 预渲染接口超时（毫秒） |
| `PRERENDER_CONCURRENCY` | `4` | 预渲染并发数（最大 4） |
| `PRERENDER_PORT` | `5137` | 预渲染阶段本地服务端口 |

`src/config/index.ts` 还包含站点级参数：允许保存的在线简历数量、是否开启邮箱验证、易支付方式等。

## 后端环境变量

后端变量位于 `resume-server/deploy/server.env`（模板为 `deploy/server.env.example`）。

### 必填配置

| 变量 | 说明 |
| --- | --- |
| `DB_HOST` / `DB_PORT` / `DB_NAME` | MongoDB 地址、端口、数据库名 |
| `DB_USER` / `DB_PASS` / `DB_AUTH_SOURCE` | MongoDB 账号密码与认证库（自建实例一般为 `admin`） |
| `MINIO_ENDPOINT` / `MINIO_PORT` / `MINIO_USE_SSL` | MinIO 域名、端口与是否 HTTPS（域名不要带 `https://`） |
| `MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD` | MinIO 访问账号与密码 |
| `HOST_URL` | 线上前端地址，用于打印页、支付回调等 |
| `WHITELIST_DOMAINS` | 允许跨域访问的前端域名，多个用英文逗号分隔 |
| `JWT_SECRET` | 登录令牌签名密钥，使用足够长的随机字符串 |
| `MAIL_HOST` / `MAIL_PORT` / `MAIL_SECURE` / `MAIL_USER` / `MAIL_PASS` | SMTP 邮件配置，`MAIL_PASS` 是邮箱授权码 |
| `SOURCE_LICENSE_TOKEN` | 源码部署运行时授权令牌（永久更新版授权） |

### 可选配置

| 变量 | 说明 |
| --- | --- |
| `PRINT_PAGE_BASE_URL` | 服务端打开打印页使用的地址，留空使用 `HOST_URL` |
| `JWT_EXPIRES_IN` | 登录令牌有效期（秒），默认 `36000000` |
| `GAOD_KEY` | 高德地图 key，未使用可留空 |
| `ALIPAY_*` | 支付宝当面付配置，不使用可留空 |
| `YIPAY_*` | 易支付配置，不使用可留空 |
| `ARTICLE_AI_*` | 每日 AI 文章配置，详见 [AI 功能与模型配置](/deployDoc/ai-configuration) |
| `SOURCE_LICENSE_FILE` | 授权文件路径，默认 `config/source-license.lic` |
| `SOURCE_LICENSE_VERIFY_URL` | 可选的在线授权校验地址；不配置时按离线签名令牌校验 |
| `SOURCE_LICENSE_CHECK_INTERVAL_HOURS` | 运行时授权周期复检间隔，默认 `6` 小时 |

### 部署与路径配置

| 变量 | 说明 |
| --- | --- |
| `DEPLOY_SERVER` | 一键部署的服务器 SSH 地址，例如 `root@1.2.3.4` |
| `DEPLOY_MODE` | `backend` / `fresh` / `server`，控制一键部署启动哪些服务 |
| `DEPLOY_WITH_WORDPRESS` | 是否同时部署独立站点 joblife（WordPress + MySQL），默认 `false` |
| `DEPLOY_REMOTE_DIR` | 远程部署目录，默认 `/www/wwwroot/resume-server/deploy` |
| `MONGO_DATA_DIR` / `MINIO_DATA_DIR` / `MINIO_CONFIG_DIR` | 沿用旧服务器目录时使用 |
| `INFRA_DATA_DIR` | 全新自建 MongoDB / MinIO 的数据目录 |
| `BACKUP_DIR` / `BACKUP_KEEP` / `SKIP_BACKUP` | 部署备份目录、保留份数与是否跳过备份 |

## 修改配置后何时需要重启

- **只修改 `deploy/server.env`**：后端重新执行 `./deploy.sh` 或 `docker compose up -d` 即可加载新配置，无需重新构建镜像。
- **修改前端 `.env.*`**：需要重新执行 `pnpm build` / `pnpm build:spa`，并重新部署 `dist`。
- **修改 `src/` 代码**：前后端均需重新构建或等待开发服务热更新。

## 安全提醒

- `deploy/server.env`、`wordpress.env`、`deploy/certs/`、`.env` 均不应提交到 Git。
- 配置文件建议设置权限 `chmod 600`，仅部署账号可读。
- 不要在文档、日志、Issue 或截图中暴露真实密码、API Key、授权令牌。
