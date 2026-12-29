猫步简历的文章模块已迁入原生实现，不再依赖 WordPress。当前分为两条访问链路：

- **公开文章 `/articles/`**：面向搜索引擎和所有访客，展示求职攻略、简历技巧、AI 简历等内容。
- **后台文章管理 `/admin/articleList`**：管理员发布、编辑、筛选文章，并可调用 AI 生成文章。

所有已发布且内容有效的历史文章会默认公开并允许搜索引擎收录（包括原 WordPress 文章与旧文档文章）；空标题或空内容的无效历史文章会自动归档隐藏。后台仍可通过「SEO 收录」开关单独将某篇文章设为仅内部可见。

## 前台页面

- `/articles/`：文章列表，支持分类、标签、关键词筛选与分页
- `/articles/:slug/`：文章详情，支持正文渲染、自动目录、相关阅读、复制链接与移动端适配
- `/articles/YYYY/MM/:id/`：旧 WordPress 日期链接兼容，加载后会按 `article_wp_id` 自动跳转到新的 slug 地址
- 无文章或 slug 不存在时展示友好提示并设置 `noindex`

## 文章字段说明

后台文章发布/编辑表单包含：

| 字段 | 说明 |
| --- | --- |
| 文章标题 | 必填，用于前台标题与默认 SEO 标题 |
| 文章分类 | 必填，可在发布抽屉中直接输入新分类，发布后自动同步到分类管理 |
| 文章标签 | 必填，最多 6 个，用于标签筛选与 SEO 关键词补充 |
| 摘要 | 选填，留空自动从正文提取，用于列表摘要与默认 SEO 描述 |
| 封面图 | 可上传，建议 1200×675，用于列表卡片、详情页头图和分享卡片 |
| SEO 收录 | 默认公开并允许搜索引擎收录；关闭后仅在后台可见，不进入 `/articles/`、sitemap 与搜索结果 |
| 文章状态 | `published` 发布 / `draft` 草稿；草稿不会公开 |
| SEO Slug | 留空自动生成；可手动指定英文或中文 slug，修改前请确认旧链接是否需要保留 |
| SEO 标题 | 留空使用文章标题，发布抽屉内提供搜索效果预览 |
| SEO 描述 | 留空使用文章摘要 |
| SEO 关键词 | 英文或中文逗号分隔；留空使用文章标签 |

## 后台管理

`文章管理` 包含三个菜单：

- **文章列表 `/admin/articleList`**：数据概览卡片（全部 / 已发布 / SEO 收录 / AI 生成 / 草稿箱）、关键词与分类/状态/来源/SEO 筛选、AI 文章助手状态、快速切换 SEO 公开、复制前台链接、查看、编辑、删除
- **发布文章 `/admin/addArticle`**：富文本写作 + 右侧发布抽屉；支持草稿/发布、SEO 收录开关、分类与标签、摘要自动提取、封面上传、SEO 字段与搜索结果预览；编辑时自动回显
- **文章分类 `/admin/articleCategory`**：分类搜索、文章数量统计、按分类查看文章、编辑分类（同步更新该分类下的所有文章）、删除空分类（分类下有文章时禁止删除）
- 「AI 生成文章」：指定主题、分类、模型与是否立即发布

草稿文章可先保存在草稿箱，编辑完善并改为发布后再对外公开。

## 公开 API

后端提供无需登录的公开接口，统一前缀为 `/huajian/article/public`：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/list` | 查询公开文章列表；支持 `page`、`limit`、`category`、`tag`、`keyword` |
| GET | `/detail/:slug` | 按 slug、文章 ID 或旧 WordPress `article_wp_id` 查询公开文章详情 |
| GET | `/sitemap.xml` | 输出公开文章的动态 sitemap XML，包含全部公开文章 |

公开列表只会返回同时满足以下条件的文章：

- `article_seo_public = true`（新文章与历史有效文章默认开启）
- 标题不为空且正文内容不为空
- 状态为 `published`（或历史数据未设置状态）

## SEO 输出

- 列表页：`CollectionPage` + `ItemList` + `BreadcrumbList` JSON-LD
- 详情页：`BlogPosting` + `BreadcrumbList` JSON-LD，自动输出标题、描述、关键词、canonical、Open Graph 与 Twitter Card
- 中文 slug 会自动进行 URL 编码，canonical 与 sitemap 使用编码后的地址；旧 WordPress 日期链接会跳转到新的 slug 地址
- `public/sitemap.xml` 为站点地图索引，包含静态页面地图 `sitemap-pages.xml` 与动态文章地图 `/huajian/article/public/sitemap.xml`
- `public/robots.txt` 已声明站点地图与动态文章地图
- Nginx 已移除旧 WordPress `/articles/` 代理，新文章由前端路由承接；爬虫访问时通过 `/huajian/render` 动态预渲染完整 HTML（含正文、meta 与 JSON-LD）
- `location ^~ /huajian` 防止 `/huajian/article/public/sitemap.xml` 被静态文件正则拦截

## 旧 WordPress 文章迁移

如果还需要从旧 WordPress 导入文章，可在 `resume-server` 目录执行：

```bash
npm run build
npm run article:import-wordpress
```

可选参数：

```bash
# 预览不写库
node scripts/import-wordpress-articles.js --dry-run

# 只导入 10 篇做验证
node scripts/import-wordpress-articles.js --limit=10

# 跳过图片转存
node scripts/import-wordpress-articles.js --no-images

# 指定其他 WordPress REST API 地址
node scripts/import-wordpress-articles.js --source=https://example.com/wp-json/wp/v2
```

脚本特性：

- 保留旧文章 slug（解码 percent-encoding，保持旧链接可访问）
- 保留标题、摘要、分类、标签、发布时间与修改时间
- 正文 H1 自动降级为 H2，避免详情页出现多个 H1
- 正文与特色图片下载后转存到 MinIO，移除 WordPress 的 `srcset` / `sizes`；下载失败的第三方失效图片会清理
- 按 `article_wp_id` 或 slug 幂等更新，可重复执行
- 导入文章默认 `article_seo_public = true`，并保留 `article_wp_id` 用于旧 WordPress 日期链接跳转

详细说明参见 [WordPress / joblife 与旧文章迁移](/deployDoc/wordpress-migration)。

## 每日 AI 文章

每日定时生成与手动生成见 [AI 功能与模型配置](/deployDoc/ai-configuration)。AI 写作会调用已配置 API Key 的模型，生成正文、摘要、标签与 SEO 字段，并写入文章库。

## 常见问题

- **列表为空**：检查文章是否同时满足 SEO 公开、已发布、标题和正文不为空；必要时在后台发布或重新执行迁移脚本。
- **旧文章仍可访问但不在列表**：文章被设为 `article_seo_public = false`、处于草稿/归档状态，或处于旧的空内容归档状态；在后台编辑并开启「SEO 收录」后发布即可。
- **修改 slug 后旧链接 404**：slug 是文章 URL 的一部分，修改后旧地址不会自动跳转；如文章已被搜索引擎收录，建议保留原 slug。
- **旧 WordPress 日期链接打不开**：确认文章保留了 `article_wp_id`；访问 `/articles/YYYY/MM/<id>/` 会自动跳转到当前 slug 地址。
- **动态 sitemap 没有更新**：公开文章变化后刷新 `/huajian/article/public/sitemap.xml`；若前面有 CDN / 浏览器缓存，等待缓存过期或清缓存。
- **搜索引擎抓取到空 HTML**：检查 Nginx 是否仍把 `/articles/` 代理到旧 WordPress（3210），以及爬虫预渲染是否指向当前后端 3399。
