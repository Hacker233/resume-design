猫步简历后端部署相关文件全部位于 `resume-server/deploy/`，提供 Docker Compose 模板、环境变量示例、部署脚本与详细说明。完整文档以仓库内 `deploy/README.md` 为准，本文是最常用的操作摘要。

## 部署方式

| 方式 | 适用情况 | 使用文件 |
| --- | --- | --- |
| 已有 MongoDB / MinIO | 数据库与对象存储已由云服务或其他容器提供 | `docker-compose.yml` + `server.env` |
| 服务器全新自建 | 需要同时启动后端 + MongoDB + MinIO | `docker-compose.infra.yml` + `docker-compose.yml` + `server.env` |
| 沿用旧服务器目录 | 服务器已有旧 MongoDB / MinIO 数据目录 | `docker-compose.server.yml` + `server.env` |

如果服务器上没有 Docker，也可以使用「服务器源码构建」模式：上传源码到服务器，在服务器上构建镜像并启动。

## 部署前准备

1. 准备服务器：Linux + Docker + Docker Compose 插件，开放 80 / 443；后端 3399 不对公网开放。
2. 准备阿里云 ACR 仓库，并填写 `server.env` 中的 `ACR_REGISTRY`、`ACR_NAMESPACE`、`ACR_REPOSITORY`、镜像 tag。
3. 复制配置模板：

```bash
cd /www/wwwroot/resume-server/deploy
cp server.env.example server.env
chmod 600 server.env
nano server.env
```

4. 至少填写 MongoDB、MinIO、`JWT_SECRET`、`HOST_URL`、`WHITELIST_DOMAINS`、`SOURCE_LICENSE_TOKEN` 等必填项。
5. 准备 HTTPS 证书（全新自建 MinIO 时需要 `deploy/certs/public.crt` 与 `private.key`）。

## 一键部署

### 从本地电脑一键部署（本地有 Docker）

```bash
cd resume-server
npm run deploy
```

交互菜单提供：构建并推送镜像、上传部署文件、远程启动、查看状态、备份、回滚等。也可以直接使用命令：

```bash
# 只部署后端（使用已有 MongoDB / MinIO）
npm run deploy:all -- --server root@1.2.3.4 --mode backend

# 部署后端 + 自建 MongoDB / MinIO（沿用旧服务器目录）
npm run deploy:all -- --server root@1.2.3.4 --mode server

# 全新自建（不需要旧数据目录）
npm run deploy:all -- --server root@1.2.3.4 --mode fresh

# 本机没有 Docker：上传源码到服务器构建并部署
npm run deploy:remote-build -- --server root@1.2.3.4 --mode server
```

### 在服务器上手动部署

```bash
cd /www/wwwroot/resume-server/deploy
chmod +x deploy.sh deploy-infra.sh
./deploy.sh <镜像tag>
```

`deploy.sh` 会自动检查 `server.env`、登录 ACR、拉取镜像、启动容器并做健康检查。

## 后端部署后的验证

```bash
docker ps | grep resume-server
docker logs --tail 100 resume-server
curl -i http://127.0.0.1:3399/huajian/article/public/list?page=1&limit=1
```

正常情况下后端容器状态为 `Up`，接口返回 200。

## 前端部署

前端构建产物为 `resume-design/dist`：

```bash
cd resume-design
pnpm install
pnpm build
```

将 `dist` 目录部署到 Nginx 静态站点根目录，并配置前端路由回退。前端环境变量 `.env.production` 中 `VITE_SERVER_ADDRESS` 指向后端域名。

## 部署后需要检查的配置

- `HOST_URL`、`WHITELIST_DOMAINS` 与实际访问域名一致
- 前端 `VITE_SERVER_ADDRESS` 指向正确后端地址
- `SOURCE_LICENSE_TOKEN` 已配置且后端启动日志显示授权校验通过
- `/articles/`、`/articles/:slug/`、`/deployDoc` 路由在 Nginx 下可正常刷新
- `robots.txt`、静态 sitemap、动态文章 sitemap 可访问
- 支付回调地址、MinIO 上传与 PDF 导出均验证通过

更多部署细节（ACR 配置、Docker 安装、备份、回滚、DNS 排查、MinIO 数据迁移）请参考 `resume-server/deploy/README.md` 与 `deploy/docs/`。
