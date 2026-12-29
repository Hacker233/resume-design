前端支持两种生产构建模式：SPA 与 SSR（预渲染）。理解两种模式的区别，可以避免部署后页面空白、SEO 收录异常或生成文件冲突。

## 构建模式对比

| 模式 | 命令 | 产物特点 | 适用场景 |
| --- | --- | --- | --- |
| SPA | `pnpm build:spa` | 仅生成单页应用，不执行预渲染 | 简单静态托管、调试、或由外部服务端渲染 |
| SSR / 预渲染 | `pnpm build:ssr`（等同 `pnpm build`） | 生成 SPA 之外，额外预渲染模板详情页、SEO 页面与 `sitemap.html` | 生产环境、需要更好的 SEO 收录 |

## `pnpm build:ssr` 做了什么

1. 清空 `dist`。
2. 生成模板与 SEO 数据：执行 `tools/seo/generate-seo-data.mjs` 与 `handleTemplateJson.js`，根据 `ssr-data/` 生成 `public/static/templates.json`、`words.json`、`ppt.json`、`public/sitemap.xml` 以及 `src/static/` 下的数据模块。
3. 生成预渲染数据：执行 `generate-prerender-data.ts`，从后端读取友链、微信群等公开数据，写入 `.temp/prerender-data.json`。
4. Vite 生产构建：`vite build --mode ssr`。
5. Puppeteer 预渲染：读取公开数据，预渲染模板详情页、`/resume-examples/**`、`/resume-templates/**`、首页和 `sitemap.html`。

> 预渲染阶段会访问 `PRERENDER_API_BASE`（默认 `https://maobucv.com`），需要本机有可用的 Chrome / Chromium，并保证网络可访问后端接口。必要时可通过环境变量覆盖接口地址与超时。

## 构建产物

```text
dist/
  index.html                      SPA 入口
  template/template-*.html        模板详情预渲染页
  resume-examples/**/index.html   岗位简历范文预渲染页
  resume-templates/**/index.html  行业 / 岗位模板专题预渲染页
  sitemap.html                    静态站点地图页面
  sitemap.xml                     静态 sitemap（含 SEO 页面与 /articles/ 入口）
  static/                         JS、CSS、字体、图片等资源
```

## 常用脚本

```bash
pnpm dev                    # 本地开发
pnpm build:spa              # 纯 SPA 构建
pnpm build:ssr              # 完整生产构建 + 预渲染
pnpm build                  # 等同 build:ssr
pnpm preview:dist           # 预览已有 dist
pnpm generate-templates     # 仅生成模板、SEO 数据与静态 sitemap
pnpm seo:generate           # 仅生成岗位范文 / 模板专题数据
pnpm generate:prerender-data # 仅生成预渲染数据
```

## SEO 与文章模块

- `/articles/` 列表页和 `/articles/:slug/` 详情页为动态 SPA 页面，由前端 `useSeoHead` 动态写入 title、description、canonical、Open Graph 与 JSON-LD。
- 动态文章 sitemap 由后端提供：`/huajian/article/public/sitemap.xml`，已在 `public/robots.txt` 中声明。
- 静态 sitemap（构建生成）会收录 `/articles/` 入口；文章详情页由动态 sitemap 收录。
- 生产环境 Nginx 需要把所有前端路由回退到 `index.html`，否则直接访问 `/articles/xxx/`、`/deployDoc/xxx` 会 404。

## 构建注意事项

- `public/sitemap.xml`、`public/static/*.json`、`src/static/*.ts`、`src/static/seo/index.json` 等是构建生成文件，通常不需要手动修改；如提交代码时发现它们被构建脚本改动，可恢复为仓库版本。
- 不要在预渲染期间关闭后端；否则公开数据接口失败可能导致预渲染数据缺失。
- 构建内存不足时，可增大 Node 内存限制后重试，例如 `NODE_OPTIONS=--max-old-space-size=4096 pnpm build:ssr`。
- 预渲染页面依赖模板数据完整，请先确认 `ssr-data/` 下模板、Word、PPT 数据存在。
