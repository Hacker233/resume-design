猫步简历 `/articles/` 已迁移为原生文章模块，**不再依赖 WordPress**。仓库中的 WordPress / MySQL 部署文件仅用于另一个独立站点 joblife，以及旧 WordPress 文章的一次性迁移数据源。

## 旧文章迁移到原生模块

在 `resume-server` 目录执行：

```bash
npm run build
npm run article:import-wordpress
```

默认从 `https://maobucv.com/articles/wp-json/wp/v2` 拉取文章并写入当前配置的 MongoDB，同时把正文图片与封面图片转存到 MinIO。

### 可选参数

```bash
node scripts/import-wordpress-articles.js --dry-run
node scripts/import-wordpress-articles.js --limit=10
node scripts/import-wordpress-articles.js --no-images
node scripts/import-wordpress-articles.js --source=https://example.com/wp-json/wp/v2
```

| 参数 | 说明 |
| --- | --- |
| `--dry-run` | 只拉取并预览前几篇，不写数据库 |
| `--limit=10` | 只导入指定数量文章 |
| `--no-images` | 跳过图片下载转存，保留原图片地址 |
| `--source=URL` | 指定其他 WordPress REST API 地址 |

## 脚本行为

- 按 `article_wp_id` 或 slug 匹配已有文章，重复执行会更新而不会重复插入。
- 保留原文章标题、摘要、分类、标签、发布时间与修改时间。
- 旧 slug 自动解码 percent-encoding 作为中文 slug，保持旧链接结构 `/articles/<slug>/` 可访问。
- 保留 `article_wp_id`，旧 WordPress 日期链接 `/articles/YYYY/MM/<id>/` 会自动跳转到新的 slug 地址，避免旧收录链接 404。
- 正文 H1 降级为 H2，移除 WordPress 的 `srcset` / `sizes`，避免详情页多个 H1 或引用旧站图片。
- 正文与特色图片下载后转存 MinIO 的 `resume` 桶，图片地址改为 MinIO 地址。
- 第三方已失效图片（下载失败且不是 WordPress 域名）会从正文中清理，避免迁移后裂图。
- 导入文章默认 `article_seo_public = true`、状态 `published`，并记录来源 `wordpress`。
- 后台所有已发布且内容有效的历史文章会一次性默认公开并允许搜索引擎收录；空标题或空内容的无效历史文章自动归档隐藏。

## 迁移后检查

1. 调用公开列表接口确认数量：`GET /huajian/article/public/list?page=1&limit=10`
2. 随机打开几篇含图片的文章，确认图片可访问且正文正常
3. 访问 `/huajian/article/public/sitemap.xml`，确认全部公开文章 URL 已收录
4. 访问 `/articles/` 与 `/articles/<中文slug>/`，确认列表、详情、SEO 信息正常；再访问一个旧日期链接 `/articles/YYYY/MM/<id>/`，确认能跳到新地址
5. 用 `curl -A "Baiduspider"` 或浏览器无痕窗口检查 `/articles/<slug>/`，确认 Nginx 不再把 `/articles/` 代理到旧 WordPress
6. 后台文章列表确认来源显示为「WordPress 迁移」，状态显示为 SEO 公开

## 停止旧 WordPress 站点

迁移完成并验证后，`/articles/` 已不再依赖 WordPress，可以：

- 不再启动 `docker-compose.wordpress.yml` 中的 `wordpress` 服务
- 或停止旧 WordPress 容器，仅保留 joblife 与 MySQL

WordPress 容器与数据目录属于另一个独立站点部署文件，停止容器不会删除数据卷；确认 joblife 仍可正常访问后再决定是否清理。

## 关于 joblife

`docker-compose.wordpress.yml` 同时包含旧猫步 WordPress、joblife（WordPress）与 MySQL。若仍需 joblife，请保留该文件与 `wordpress.env`：

```bash
cp deploy/wordpress.env.example deploy/wordpress.env
chmod 600 deploy/wordpress.env
./deploy-wordpress.sh joblife
```

`/articles/` 原生模块不需要 WordPress 或 MySQL，也不会读取 WordPress 数据库。
