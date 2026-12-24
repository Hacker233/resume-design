# server-assets.example：服务器初始化文件示例

这个目录是给**全新服务器 / 没有旧 `resume-web` 容器**的开源用户参考的。

项目不会提供任何真实证书和你的线上 Nginx 配置。部署前请在本机创建 `deploy/server-assets/`（已加入 `.gitignore`，不会提交到 Git），放入你自己的文件：

```
deploy/server-assets/
├── nginx-nav.conf          # 你的 Nginx 配置（也可以命名为 nginx.conf 并在 web.env 中配置 WEB_NGINX_CONF）
├── certs/                  # 主站 HTTPS 证书：fullchain.crt、private.pem（或按你的 Nginx 配置里的文件名）
├── nav/certs/              # 可选：nav 子站证书（只有 nginx-nav.conf 用到时）
├── tools/certs/            # 可选：tools 子站证书
├── tools/dist/             # 可选：tools 子站静态文件
└── onenav/certs/           # 可选：joblife.cn 等子站证书
```

## 最小可用示例

1. 复制示例 Nginx 配置并改名：

```bash
cp nginx-nav.conf.example ../server-assets/nginx-nav.conf
```

2. 按自己的域名、证书文件名、后端地址修改 `nginx-nav.conf`（把 `<你的域名>`、`<后端服务器IP>` 等占位符替换掉）。

3. 准备证书（二选一）：

- 阿里云/腾讯云免费 SSL 证书，下载 Nginx 版本，把 `fullchain.crt`（或 `public.crt`/`xxx.pem`）和 `private.key`（或 `private.pem`）放入 `server-assets/certs/`；
- 本地测试可用自签名证书，但浏览器会提示不安全。

4. 在 `deploy/web.env` 确认路径：

```ini
DEPLOY_REMOTE_DIR=/www/wwwroot/resume-design/deploy
WEB_APP_ROOT=/www/wwwroot/resume-design
WEB_NGINX_CONF=/www/wwwroot/resume-design/nginx-nav.conf
WEB_SSL_DIR=/www/wwwroot/resume-design/certs
```

如果不需要 nav/tools/onenav 子站，可以不创建这些证书目录，但 Nginx 配置中不要引用对应路径。

5. 执行 `npm run deploy`，预检查发现服务器缺少初始化文件且本地存在 `deploy/server-assets/` 时，会询问是否上传，选 `y` 即可。

> 如果你是从已有服务器迁移：直接下载旧服务器 `/www/wwwroot/resume-design` 里正在使用的 `nginx-nav.conf`（或 `nginx.conf`）、证书目录、`tools/dist` 等放到 `server-assets/` 即可，不要使用简化示例覆盖原来的线上配置。
