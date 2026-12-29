这里整理了部署与使用过程中最常见的问题。遇到问题时，建议先查看后端日志与浏览器控制台。

## 本地开发

### 1. `pnpm dev` 启动失败 / Node 版本不兼容

前端 Vite 7 需要 Node `20.19+` 或 `22.12+`。升级 Node 后删除旧的 `node_modules` 并重新 `pnpm install`。

### 2. 后端启动后立即退出

查看后端控制台错误，常见原因：

- `deploy/server.env` 缺失或仍为占位符
- MongoDB / MinIO 连接失败
- 未配置 `SOURCE_LICENSE_TOKEN` 或授权无效（会提示源码部署授权相关错误）
- 端口 `3399` 被占用

### 3. 前端接口 401 / CORS

- 401：登录令牌过期或未携带 `Bearer` 前缀；重新登录。
- CORS：开发环境允许 localhost / 内网地址；生产环境需要把前端域名加入 `WHITELIST_DOMAINS`，并重启后端。

## 文章模块

### 4. `/articles/` 显示没有文章

公开文章需要同时满足：

- `article_seo_public = true`（后台「SEO 公开」开启）
- 不是「需要购买源码」的文章
- 状态为已发布（非草稿）

可在后台文章列表检查状态，或从旧 WordPress 迁移文章。

### 5. 文章详情刷新 404

SPA 路由需要 Nginx 回退到 `index.html`：

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

如果接口 `/huajian/article/public/detail/...` 正常，但直接访问 `/articles/xxx/` 404，基本都是 Nginx 回退未配置。

### 6. 中文 slug 打开失败或出现双重编码

确保链接与 API 调用只对 slug 进行一次 `encodeURIComponent`；不要手动对已经编码的 URL 再次编码。项目内文章卡片、canonical、sitemap 已处理编码。

### 7. sitemap 没有包含最新文章

动态文章 sitemap 地址为：

```text
https://你的域名/huajian/article/public/sitemap.xml
```

确认 `robots.txt` 已声明该地址，并检查浏览器 / CDN 缓存。静态 sitemap 由构建生成，包含 `/articles/` 入口。

### 8. AI 生成文章失败 / 返回内容不是有效 JSON

- 确认「AI模型列表」中模型 Key 正确且网络可访问模型服务商
- 尝试切换更稳定的模型
- 查看后端日志中模型返回片段；后端已启用 JSON 模式和自动重试
- 若提示未配置模型，请先补齐模型 API Key

## AI 与导出

### 9. 导出 PDF / PNG 失败

- 后端需要可用的 Chrome / Chromium，首次导出可能较慢
- 检查服务器内存与 `/dev/shm`，项目启动参数已包含 `--disable-dev-shm-usage`
- 检查打印预览地址是否在后端允许的白名单 / 本机地址中
- Nginx 代理超时建议至少 120-180 秒
- 中文字体与韩文字体缺字问题已通过内置字体处理；若自定义模板使用了其他字体，请确认字体可加载

### 10. 图片上传失败 / 显示裂图

- 检查 MinIO 配置与证书；`MINIO_ENDPOINT` 不要带协议和端口
- 确认浏览器能访问 `https://<MinIO域名>:9000/resume/...`
- 如果使用 HTTPS 页面，MinIO 地址也必须是 HTTPS，否则可能被浏览器拦截混合内容

## 源码授权

### 11. 启动提示未检测到源码部署授权令牌

在 `deploy/server.env` 配置 `SOURCE_LICENSE_TOKEN`，或将令牌保存到 `config/source-license.lic`。令牌从个人中心「源码授权」复制，注意不要截断。

### 12. 授权在线校验失败 / 定期校验异常

- 检查 `SOURCE_LICENSE_VERIFY_URL` 是否可访问
- 确认授权未被撤销；如已在后台重新签发令牌，重启后端更新令牌
- 离线环境可以不配置 `SOURCE_LICENSE_VERIFY_URL`，使用签名令牌离线校验

## 构建与部署

### 13. `build:ssr` 预渲染失败

- 确认本机有 Chrome / Chromium，或 Puppeteer 下载完成
- 确认 `PRERENDER_API_BASE` 可访问，接口超时不小于 `PRERENDER_API_TIMEOUT`
- 内存不足时增加 Node 内存限制：`NODE_OPTIONS=--max-old-space-size=4096`
- 如果只是调试前端、不需要预渲染，可先使用 `pnpm build:spa`

### 14. 修改环境变量不生效

- 前端修改 `.env.*` 后需要重新构建并部署 `dist`，开发环境需重启 `pnpm dev`
- 后端修改 `deploy/server.env` 后需要重启后端容器 / 进程
- Docker 部署确认使用了正确的 env 文件，容器内没有残留旧配置

### 15. 部署后页面 404 / 找不到静态资源

- 检查 Nginx root 是否指向 `dist` 目录
- 修改 `VITE_PUBLIC_PATH` 后需确认 Nginx 子路径配置
- 检查 Nginx 是否把 `/static/` 错误重写到 `index.html`

### 16. 为什么项目文档页面可以公开访问，而旧源码文章需要登录？

项目文档已迁移为公开的静态文档中心；旧源码部署文档仍属于历史源码授权内容，不混入项目文档和 SEO 文章列表。
