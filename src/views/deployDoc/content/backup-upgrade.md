本页说明如何备份、更新、回滚猫步简历服务，以及如何安全地执行数据库迁移与清理。

## 部署前自动备份

`deploy.sh` 在远程部署前默认会使用 `mongodump` 备份 MongoDB 到服务器 `backup/` 目录，可通过 `server.env` 调整：

```env
BACKUP_DIR=/www/wwwroot/resume-server/backup
BACKUP_KEEP=3
MONGO_BACKUP_CONTAINER=resume-mongodb
SKIP_BACKUP=false
```

- `BACKUP_KEEP` 控制最多保留最近几份备份，超出后自动清理最旧备份。
- 默认不跳过备份；如数据库较大、维护时间需要可临时设置 `SKIP_BACKUP=true`，但不推荐。
- MinIO 文件请单独做定时备份或磁盘快照；备份脚本只覆盖 MongoDB。

## 使用备份脚本

`deploy/deploy-backup.sh` 支持手动或定时执行备份；也可以直接进入容器或使用 `mongodump`：

```bash
docker exec -it resume-mongodb mongodump \
  --uri="mongodb://用户名:密码@127.0.0.1:27017/resume?authSource=admin" \
  --archive=/backup/resume-$(date +%F).archive --gzip
```

建议将备份同步到其他服务器或对象存储，并定期验证可恢复性。

## 更新服务

### 只更新前端

```bash
cd resume-design
pnpm install
pnpm build
# 将 dist 部署到 Nginx 静态目录，按需 reload Nginx
```

### 只更新后端代码

```bash
cd resume-server
npm run build
npm run deploy:all -- --server root@<IP> --mode server
```

或使用交互菜单 `npm run deploy`，或远程构建：

```bash
npm run deploy:remote-build -- --server root@<IP> --mode server
```

### 只改后端配置或密码

修改服务器上的 `deploy/server.env` 后重新执行：

```bash
cd /www/wwwroot/resume-server/deploy
./deploy.sh
```

无需重新构建镜像。修改 `deploy/server.env` 后记得检查容器内配置是否生效。

## 回滚

- 镜像回滚：`npm run deploy:rollback -- --server root@<IP> --tag <旧镜像tag>`，或在交互菜单中选择历史版本。
- 配置回滚：恢复之前的 `deploy/server.env` 并重新执行 `./deploy.sh`。
- 数据回滚：使用备份的 MongoDB `mongorestore` 恢复；执行前先停止写入或备份当前数据。

## 数据库与脚本升级

- 后端启动时会自动执行幂等的数据补齐（如历史文章 slug / 状态 / 阅读时长字段、菜单清理等）。
- 源授权历史数据迁移、导出记录清理等也会在启动时自动处理，正常无需手工执行。
- WordPress 文章迁移、项目管理文档更新等一次性任务，请在升级后按对应文档执行脚本或重新构建前端。

## 清理磁盘

```bash
npm run deploy:clean -- --server root@<IP>
npm run deploy:clean -- --server root@<IP> --deep
```

清理 Docker 悬空镜像、构建缓存、已停止容器等，不会删除数据卷与业务数据目录。注意不要误删 `data/`、`minio/`、MongoDB 数据目录。

## 升级检查清单

1. 部署前备份 MongoDB，确认 MinIO 文件有备份策略。
2. 更新前后端代码或镜像，执行 `npm run build` / `pnpm build`。
3. 重启服务，查看启动日志确认无报错。
4. 验证登录、AI 功能、文章列表/详情、sitemap、支付回调与导出功能。
5. 如涉及环境变量变更，检查配置文件权限与是否被 Git 忽略。
