生产环境建议使用 Nginx 反向代理后端并托管前端静态文件，同时启用 HTTPS。3399 端口只应监听内网或本机，不直接暴露公网。

## 后端反向代理

```nginx
# ^~ 避免 /huajian/article/public/sitemap.xml 被静态文件正则拦截
location ^~ /huajian {
    proxy_pass http://127.0.0.1:3399/huajian;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    # AI 生成、PDF 导出等长请求需要更长超时
    proxy_connect_timeout 60s;
    proxy_send_timeout 180s;
    proxy_read_timeout 180s;
}
```

说明：

- 后端已启用 `trust proxy`，必须传递 `X-Real-IP` / `X-Forwarded-For`，限流才能按真实用户 IP 计算。
- `proxy_read_timeout` 建议至少 120-180 秒，避免 AI 生成文章、AI 诊断、导出大文件时被 Nginx 提前断开。
- 如果使用 WebSocket 或 SSE 相关功能，可按需增加 `Upgrade` / `Connection` 头配置。
- `/articles/` 必须由新版前端承接，**不要把 `/articles/` 代理到旧 WordPress / 3210**；否则新文章和 SEO 标签不会被搜索引擎看到。
- 推荐配置爬虫动态预渲染：识别到 Baiduspider、Googlebot、Bingbot 等 UA 时转发到后端 `/huajian/render/<路径>`，后端用 Puppeteer 返回渲染后的完整 HTML；普通用户仍访问静态 SPA。完整配置参考 `deploy/server-assets.example/nginx-nav.conf.example`。
- `sitemap.xml`（站点地图索引）、`sitemap-pages.xml`（静态页地图）、`robots.txt` 需要精确匹配为静态文件；动态文章地图为 `/huajian/article/public/sitemap.xml`。

## 前端静态站点

前端构建产物 `dist/` 部署为静态站点：

```nginx
server {
    listen 443 ssl http2;
    server_name maobucv.com;

    ssl_certificate     /path/to/fullchain.pem;
    ssl_certificate_key /path/to/privkey.pem;

    root /www/wwwroot/resume-design/dist;
    index index.html;

    location /huajian/ {
        proxy_pass http://127.0.0.1:3399;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 180s;
    }

    # 静态资源缓存
    location /static/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    # 预渲染页面与 SPA 路由回退
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## 多页面与深链接

以下路径都需要 Nginx 回退到 `index.html`：

- `/articles/`
- `/articles/:slug/`（slug 可能包含 URL 编码的中文）
- `/articles/:year/:month/:id/`（旧 WordPress 日期链接跳转）
- `/deployDoc`
- `/deployDoc/:slug`
- `/resume-examples/**`、`/resume-templates/**`（如果对应预渲染文件存在则优先命中静态文件）
- `/admin/**`、`/person/**`

如果使用 CDN，请确保 HTML 不长期缓存，静态资源可长期缓存。

## MinIO HTTPS

如果 MinIO 使用独立域名与端口（默认 9000），需要：

- 证书域名与 `MINIO_ENDPOINT` 一致
- 前端浏览器可直接访问 MinIO 文件地址
- 安全组 / 防火墙放行 MinIO 端口
- `MINIO_USE_SSL=true` 时后端通过 HTTPS 连接 MinIO

## 验证清单

```bash
curl -I https://你的域名/
curl -I https://你的域名/articles/
curl -I https://你的域名/articles/任意已发布文章slug/
curl -I -A "Baiduspider" https://你的域名/articles/任意已发布文章slug/
curl -I https://你的域名/deployDoc
curl -I https://你的域名/sitemap.xml
curl -I https://你的域名/sitemap-pages.xml
curl -I https://你的域名/huajian/article/public/list?page=1&limit=1
curl -I https://你的域名/huajian/article/public/sitemap.xml
```

以上地址都应返回正常状态。用爬虫 UA 请求文章页时，返回的 HTML 应包含文章标题、正文与 `application/ld+json` 结构化数据。若文章详情刷新 404，优先检查 Nginx 的 `try_files` 回退规则和旧 `/articles/` 代理是否已移除。
