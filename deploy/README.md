# 猫步简历前端部署指南（小白版）

这份文档写给第一次部署前端的同学，照着做就行。前端是 Vue 3 + Vite 项目，生产环境用 **Docker + Nginx** 运行，镜像放在阿里云 ACR 的 `<命名空间>/maobu-front` 仓库。

> 一句话流程：**本机构建前端 Docker 镜像 → 推送到阿里云 ACR → 服务器拉取镜像 → 用新镜像启动 `resume-web` 容器 → 自动检查网站是否正常。**

---

## 开源用户部署前须知

本项目（猫步简历前端）是开源项目，仓库里**已经提供**：

- `deploy/Dockerfile`：前端镜像构建（`build:ssr` + Nginx）
- `deploy/docker-compose.yml`、`deploy/deploy.sh`、`deploy/deploy-remote-build.sh`
- `deploy/cli.js`：交互式一键部署/回滚/清理/SSH 免密脚本
- `deploy/web.env.example`：配置模板
- `deploy/server-assets.example/`：服务器初始化文件示例（简化版 `nginx-nav.conf.example` 等）
- 本文档

**需要你自己准备的（项目不包含、也不应该包含）**：

| 需要自备 | 说明 |
| --- | --- |
| 阿里云 ACR 私有仓库 | 在 ACR 个人实例创建命名空间和私有仓库（例如 `你的命名空间/maobu-front`），并设置固定密码 |
| 服务器 | 已安装 Docker 和 Docker Compose，能 SSH 登录；默认目录为 `/www/wwwroot/resume-design`，可自行修改 |
| 域名和 HTTPS 证书 | 你的正式证书（私钥不能提交到 Git）；示例配置里的域名/IP 都只是占位符 |
| Nginx 配置 | 全新服务器可参考 `deploy/server-assets.example/nginx-nav.conf.example` 修改后放到 `deploy/server-assets/nginx-nav.conf`；已有线上配置优先复用你的原配置 |
| 后端服务 | 前端 `/huajian` 接口需要后端运行（默认反向代理到后端 3399 端口） |

如果配置缺失或还是占位符，`npm run deploy` 会明确列出缺少哪些项，并提示使用菜单 `7` 逐项填写；如果服务器缺少初始化文件，会提示上传 `deploy/server-assets/`。文档中出现的 `<服务器IP>`、`crpi-xxxx...`、`<你的阿里云账号全名>` 都是占位符，请替换为你自己的值。

---

## 一、先搞清楚谁在哪里

### 本机（你的 Windows 电脑）

```
resume-design/
├── package.json
├── src/                     # 前端源码
├── deploy/                  # 部署相关文件（重点）
│   ├── Dockerfile           # 构建前端镜像
│   ├── docker-compose.yml   # 服务器上怎么启动 resume-web
│   ├── web.env              # 你的真实配置（ACR 地址/账号密码/服务器地址），不提交 git
│   ├── web.env.example      # web.env 的模板
│   ├── server-assets/       # 服务器初始化文件（证书、nginx 配置、tools 等），不提交 git
│   ├── server-assets.example/ # 开源用户参考：简化版 nginx 配置示例和说明
│   ├── cli.js               # npm run deploy 的执行程序
│   ├── deploy.sh            # 服务器上拉镜像/启动/健康检查
│   ├── deploy-remote-build.sh
│   └── README.md            # 本文档
└── ...
```

### 服务器（`/www/wwwroot/resume-design`）

```
/www/wwwroot/resume-design/
├── nginx-nav.conf           # 线上 Nginx 配置（不要随便改）
├── certs/                   # 主站 HTTPS 证书
├── nav/certs/               # nav 子站 HTTPS 证书
├── tools/certs/             # tools 子站 HTTPS 证书
├── tools/dist/              # tools.maobucv.com 的静态文件
├── onenav/certs/            # joblife.cn 的 HTTPS 证书
└── deploy/                  # 部署脚本和配置（由部署命令自动创建/上传）
    ├── docker-compose.yml
    ├── deploy.sh
    ├── deploy-remote-build.sh
    └── web.env
```

服务器上**不需要**源码、`node_modules`、`dist`，也不需要安装 Node.js / pnpm。

---

## 二、服务器需要准备什么

### 情况 A：服务器上已经有旧的 `resume-web` 容器（你现在就是这种情况）

**几乎什么都不用准备**，只需要：

1. 服务器装有 Docker 和 Docker Compose
2. 服务器上旧 `resume-web` 容器还在运行（它会提供 Nginx 配置和证书的挂载信息）
3. 你能 SSH 登录服务器（root 密码或 SSH 密钥）
4. 服务器能访问阿里云 ACR

部署脚本会自动读取旧 `resume-web` 容器挂载的 `nginx-nav.conf`、`certs`、`nav/certs`、`tools/certs`、`tools/dist`、`onenav/certs` 路径，并在创建新容器时继续使用。**你不需要手动配置这些路径，Nginx 配置和证书也不会被修改或删除。**

### 情况 B：服务器目录已清空 / 全新服务器

本机 `deploy/server-assets/` 已经准备好了服务器需要的初始化文件：

```
deploy/server-assets/
├── nginx-nav.conf
├── certs/          # 主站证书
├── nav/certs/
├── tools/certs/
├── tools/dist/     # tools 站点静态文件（约 70MB）
└── onenav/certs/
```

部署前检查发现服务器缺少这些文件时，会自动询问是否上传，选 `y` 就会自动打包上传到 `/www/wwwroot/resume-design`。**不需要手动 scp。**

> 这些证书是私钥，`deploy/server-assets/` 和 `deploy/web.env` 都已加入 `.gitignore`，不会提交到 Git，请勿发给别人。

---

## 三、第一次部署前检查本机配置

打开 `resume-design/deploy/web.env` 确认以下内容（你的本地文件已经填好）：

```ini
ACR_REGISTRY=crpi-xxxx.cn-shanghai.personal.cr.aliyuncs.com
ACR_NAMESPACE=maobucv
ACR_REPOSITORY=maobu-front
ACR_USERNAME=<你的阿里云账号全名>
ACR_PASSWORD=你的ACR固定密码
DEPLOY_SERVER=root@<服务器IP>
DEPLOY_REMOTE_DIR=/www/wwwroot/resume-design/deploy
```

说明：

- `ACR_USERNAME` 是阿里云账号全名（手机号），`ACR_PASSWORD` 是 ACR 控制台“访问凭证”里的固定密码，不是阿里云登录密码。
- `DEPLOY_SERVER` 只填 IP（`<服务器IP>`）也可以，脚本会自动补成 `root@<服务器IP>`。
- ACR 的 `maobu-front` 仓库需要已经创建（你已创建好）。

也可以执行以下命令检查配置：

```powershell
cd <项目目录>\resume-design
npm run deploy:init
```

看到“配置检查通过”即可。

---

## 四、最常用操作：一键部署（推荐）

### 1. 确认本机 Docker Desktop 已启动

打开 Docker Desktop，等左下角/托盘图标显示运行中，然后执行：

```powershell
docker info
```

不报错就行。如果没启动，启动后再继续。

### 2. 执行部署命令

```powershell
cd <项目目录>\resume-design
npm run deploy
```

会看到一个菜单：

```
1. 一键部署全部（Docker 内构建推送 + 上传 + 远程启动 + 健康检查）
2. 仅构建并推送镜像到 ACR（Docker 内 build:ssr）
3. 仅上传并远程部署（跳过构建）
4. 服务器源码构建并部署（无需本机 Docker/WSL）
12. 本地构建一键部署（本机 pnpm build:ssr → 校验并打包本地 dist → 推送 → 远程部署）
5. 查看容器状态 / 日志
6. 初始化 / 检查 web.env
7. 交互式填写 / 修改 web.env
8. 登录 ACR
9. 回滚到之前的镜像版本
10. 清理服务器 Docker 垃圾
11. 配置服务器 SSH 免密登录
0. 退出
```

输入 **`1`** 回车，然后按照下面的提示回答。

> 如果想先在本地执行 `pnpm build:ssr` 再部署（与原手工流程一致，不在 Docker 内重新预渲染），请选择菜单 **`12`**，或执行 `npm run deploy:local`：
> - 本机执行 `pnpm run build:ssr`，校验 `dist/index.html` 与 `dist/template` 后，用 `deploy/Dockerfile.dist` 把本地 `dist` 打包成 `nginx:1.31.11` 镜像并推送 ACR，再远程部署。
> - 如果 `dist/index.html` 中检测到预渲染残留错误提示（`Network Error` / `el-message--error`）或模板页为空，会自动中止，避免把异常页面发到线上。
> - 该模式需要本机 Docker 仅用于打包推送镜像；不需要 Docker 构建 `build:ssr`。

### 3. 按照提示操作

一般会依次遇到这些提问（括号里是推荐回答）：

1. **是否配置 SSH 免密登录**
   - 如果之前没配过密钥，会问是否现在配置（建议选 `y`，输入 1~2 次服务器密码后以后都不用输）
   - 已经配置过则不会再问
2. **服务器检查结果**
   - 会显示 Nginx 配置、证书、Docker、旧 `resume-web` 容器是否存在
   - 如果服务器缺少初始化文件且本机有 `deploy/server-assets/`，会问是否上传 → 选 `y`
3. **是否用本地文件覆盖上传**
   ```
   服务器上已有部署文件，是否用本地文件覆盖上传？（会覆盖 docker-compose.yml、deploy.sh、web.env）[y/N]:
   ```
   → 输入 **`y`**（让服务器用上最新的部署脚本和配置）
4. **旧容器 `resume-web` 重名**
   ```
   是否自动停止旧容器并重命名为 "<名称>-old-<时间>" 后创建新容器？[Y/n]:
   ```
   → 直接回车（默认 `y`）。旧的 Nginx 配置和证书不会删除，旧容器保留用于回滚
5. **本机 Docker 不可用时会问是否改用服务器源码构建**
   - 一般 Docker 正常不会出现；想在本机构建就选 `n`，没装 Docker 就选 `y`
6. 之后全自动执行：
   - 本机构建镜像（`node:22-alpine` + pnpm + Chromium + `build:ssr`）
   - 推送 `<命名空间>/maobu-front:<时间戳>` 和 `:latest` 到 ACR
   - 上传 `docker-compose.yml`、`deploy.sh`、`deploy-remote-build.sh`、`web.env` 到服务器
   - 服务器拉取镜像、启动新的 `resume-web` 容器
   - 自动做健康检查

看到：

```
前端部署完成: 20261224-210000
```

说明成功了。

> 第一次构建会比较慢（需要下载基础镜像、安装 pnpm 依赖、安装 Chromium、预渲染 110 个模板页并访问 `https://maobucv.com` 获取数据），耐心等待即可。

---

## 五、部署后怎么确认网站正常

### 服务器上检查

```bash
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
```

应该能看到 `resume-web` 状态是 `Up`，端口 `0.0.0.0:80->80/tcp`、`0.0.0.0:443->443/tcp`，旧的 `resume-web-old-<时间>` 是退出状态（保留用于回滚），`twonav` 仍在运行。

查看日志：

```bash
cd /www/wwwroot/resume-design/deploy
docker compose -f docker-compose.yml --env-file web.env logs --tail=100 web
```

健康检查：

```bash
curl -I -H 'Host: maobucv.com' http://127.0.0.1/
```

应返回 `HTTP/1.1 200 OK` 或 `301`/`302`。

### 浏览器检查

- `https://maobucv.com` 首页正常打开
- 打开一个模板页，例如 `https://maobucv.com/template/template-1.html`
- 打开 `https://maobucv.com/sitemap.xml`
- 如果服务器还有这些站点，顺便看下：
  - `https://tools.maobucv.com`
  - `https://nav.maobucv.com`
  - `https://joblife.cn`

> 前端 `resume-web` 容器同时承载/转发了多个站点：`maobucv.com`（本次镜像更新）、`tools.maobucv.com`（宿主机 tools/dist）、`nav.maobucv.com`（转发 twonav 8088）、`joblife.cn`（转发 WordPress 3220），以及 `www.maobucv.com`、`91huajian.cn` 等跳转域名。除了 `maobucv.com` 的静态页面外，其他站点内容由各自的容器/目录提供，本次部署不会改动它们。

---

## 六、服务器已经清空 / 全新服务器怎么部署

如果你把服务器 `/www/wwwroot/resume-design` 删掉了，有两种做法。

### 做法 1：直接一键部署

服务器上确保旧 `resume-web` 容器已停止/删除，`/www/wwwroot/resume-design` 目录为空，然后直接执行：

```powershell
cd <项目目录>\resume-design
npm run deploy
# 选择 1 一键部署全部
```

脚本会发现服务器缺少 `nginx-nav.conf`、证书、tools/nav/onenav 等文件，检测到本地 `deploy/server-assets/` 后询问是否上传，选 `y` 即可自动完成恢复和部署。

### 做法 2：先构建再切换（推荐，减少网站停机时间）

如果想让旧网站尽量少停机，按这个顺序：

**第 1 步（本地，旧网站仍在运行）：只构建镜像**

```powershell
cd <项目目录>\resume-design
npm run deploy
# 选择 2 仅构建并推送镜像到 ACR
# 输入 tag，例如 v2026.12.24
```

等镜像推送成功（失败的话旧网站不受影响，先解决构建问题）。

**第 2 步（服务器）：停掉旧前端容器，先保留旧容器不删除**

```bash
docker stop resume-web
docker rename resume-web resume-web-old
```

> 不要动 `twonav` 容器和 `/www/wwwroot/twonav`，它们不属于前端目录。

**第 3 步（服务器）：清空前端目录**

```bash
rm -rf /www/wwwroot/resume-design
mkdir -p /www/wwwroot/resume-design
```

**第 4 步（本地）：用已构建好的镜像快速部署**

```powershell
cd <项目目录>\resume-design
npm run deploy
# 选择 3 仅上传并远程部署（跳过构建）
# 服务器：root@<服务器IP>
# 镜像 tag：v2026.12.24
```

按提示同意上传 `server-assets` 初始化文件和部署文件，几十秒内新容器就会启动完成。

**第 5 步：按第五节验证网站**，确认正常后再删除旧容器：

```bash
docker rm resume-web-old
```

---

## 七、以后更新前端代码

每次修改前端代码后：

```powershell
cd <项目目录>\resume-design
npm run deploy
# 选择 1 一键部署全部
```

> 如果服务器已有部署文件，询问“是否用本地文件覆盖上传”时建议选 `y`；旧 `resume-web` 容器重名时选默认 `y` 自动重命名。

只改了一行代码也需要重新 `build:ssr`，因为镜像里包含编译后的前端文件。

---

## 八、回滚到上一个版本

### 方式 1：交互菜单

```powershell
npm run deploy
# 选择 9 回滚到之前的镜像版本
```

脚本会列出服务器上已有的前端镜像版本（排除当前版本和 `latest`），输入编号确认即可。

### 方式 2：命令行

```powershell
npm run deploy:rollback -- --server root@<服务器IP> --tag <旧tag>
```

### 方式 3：切回旧容器（保留的 `resume-web-old-*`）

```bash
docker stop resume-web
docker rename resume-web resume-web-failed
docker rename resume-web-old resume-web
docker start resume-web
```

> 如果旧的 `resume-web-old` 是在清空目录前保留的，服务器上的 `nginx-nav.conf`、证书等现在已经由 `server-assets` 恢复到原路径，旧容器可以直接启动。

---

## 九、清理服务器 Docker 垃圾

```powershell
npm run deploy
# 选择 10 清理服务器 Docker 垃圾
```

或者：

```powershell
npm run deploy:clean -- --server root@<服务器IP>
npm run deploy:clean -- --server root@<服务器IP> --deep
```

- 默认（安全）：清理悬空镜像和构建缓存，**保留带 tag 的回滚镜像、容器、数据卷**
- `--deep`：额外清理已停止容器（如 `resume-web-old-*`）和未使用网络，清理后无法用旧容器回滚
- **始终不会执行 `docker volume prune`**，不会删除数据卷和宿主机数据

---

## 十、减少输入服务器密码：配置 SSH 免密登录

```powershell
npm run deploy
# 选择 11 配置服务器 SSH 免密登录
# 服务器地址填：<服务器IP>（只填 IP 会自动补 root@）
```

按提示输入 1~2 次服务器密码，之后所有 `ssh`/`scp` 都不再提示密码。也可以手动配置，命令参考：

```powershell
ssh-keygen -t ed25519 -C "resume-web-deploy"
$server = "root@<服务器IP>"
ssh $server "mkdir -p ~/.ssh && chmod 700 ~/.ssh"
scp "$env:USERPROFILE\.ssh\id_ed25519.pub" "${server}:/tmp/resume_key.pub"
ssh $server "cat /tmp/resume_key.pub >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys && rm -f /tmp/resume_key.pub"
```

---

## 十一、常见问题

### 1. 提示 `Docker Desktop is unable to start` / `docker info` 连不上

本机 Docker Desktop 没启动或 WSL 异常：

- 先手动打开 Docker Desktop，等引擎启动
- 仍不行时，在 `npm run deploy` 一键部署时选择提示里的“改用服务器源码构建”（菜单 4），不需要本机 Docker

### 2. 构建镜像失败

看 Docker 输出的 `ERROR` 行：

- 拉取 `node:22-alpine` / `nginx:alpine` 失败：给 Docker Desktop 配置镜像加速器或代理
- `apk add chromium` 失败：
  - 如果是 Alpine 源网络问题，检查代理/网络
  - 如果提示 `Error loading shared library libXau.so.6` 或 `libmd.so.0`，说明 Alpine 新版包依赖缺失；当前 Dockerfile 已显式安装 `libxau libxdmcp libmd`，拉取最新代码后重新构建即可（旧的构建缓存可执行 `docker builder prune -f` 清理后重试）
- pnpm 依赖下载失败：网络问题，重试
- `build:ssr` 访问 `https://maobucv.com` 失败：预渲染数据会降级为空但构建仍继续；最好是本机能访问线上接口
- 报 `Could not resolve "../../../assets/..."`：通常是文件名大小写不一致（Windows 不区分大小写所以本机能过，Linux 容器区分大小写），把仓库文件重命名为与代码引用完全一致的大小写即可
- 容器启动日志出现 `pwrite() "/run/nginx.pid" failed (1: Operation not permitted)`：不要使用 `nginx:alpine` 浮动标签（nginx 1.31.3+ 的 Alpine 镜像在部分 Docker 版本下有已知 bug），Dockerfile 已固定为 Debian 版 `nginx:1.31.11`；如自行改过基础镜像，改回固定版本即可
- 一次性构建时间较长（首次 5~15 分钟）属于正常现象

### 3. 提示 `container name "/resume-web" is already in use`

旧 `resume-web` 容器还在。交互菜单会询问是否自动停止并重命名；选 `y` 即可。如果手动执行，可：

```bash
docker stop resume-web
docker rename resume-web resume-web-old
```

### 4. 提示服务器缺少 `nginx-nav.conf` 或证书

两种情况：

- 服务器上有旧 `resume-web`：一般会自动复用它的挂载路径，不会缺
- 服务器是全新/清空后：确认本机 `deploy/server-assets/` 存在且有 `nginx-nav.conf`、`certs` 等文件，部署时选 `y` 上传即可

如果线上实际用的是 `nginx.conf` 而不是 `nginx-nav.conf`，编辑 `deploy/web.env`：

```ini
WEB_NGINX_CONF=/www/wwwroot/resume-design/nginx.conf
WEB_SSL_DIR=/www/wwwroot/resume-design/certs
```

### 5. 新容器启动失败 / 健康检查失败

服务器上查看日志：

```bash
cd /www/wwwroot/resume-design/deploy
docker compose -f docker-compose.yml --env-file web.env logs --tail=100 web
```

常见原因：

- 证书文件缺失或文件名不对（检查 `certs/`、`nav/certs/`、`tools/certs/`、`onenav/certs/`）
- 80/443 端口被其他程序或旧 `resume-web` 占用
- `nginx-nav.conf` 路径配置不对
- 服务器上 `web.env` 里的路径和实际文件位置不一致

### 6. `docker pull` 失败 / 提示未登录 ACR

检查 `deploy/web.env` 里 `ACR_USERNAME` / `ACR_PASSWORD`，或在服务器上执行一次：

```bash
docker login --username=<你的阿里云账号全名> crpi-xxxx.cn-shanghai.personal.cr.aliyuncs.com
```

### 7. 我修改了 `deploy/web.env` 但没生效

`web.env` 是在部署时上传到服务器的，需要重新执行 `npm run deploy`（选择 3 仅上传并远程部署即可，不用重新构建）。

### 8. 怎么查看某个站点的页面/日志

```bash
# 容器状态
docker ps -a

# 日志
docker logs --tail=100 resume-web

# 在本机测试主站
curl -I -H 'Host: maobucv.com' http://127.0.0.1/
curl -I -H 'Host: tools.maobucv.com' http://127.0.0.1/
```

---

## 十二、命令速查

```powershell
npm run deploy                                      # 打开交互菜单（新手推荐）
npm run deploy:init                                 # 初始化/检查 deploy/web.env
npm run deploy:build -- --tag v1.0.0                # 仅构建 build:ssr 镜像并推 ACR
npm run deploy:remote -- --server root@<IP> --tag v1.0.0
                                                    # 构建 + 上传 + 远程部署
npm run deploy:remote -- --server root@<IP> --tag v1.0.0 --skip-build --skip-upload
                                                    # 用已推送镜像直接重新部署
npm run deploy:remote-build -- --server root@<IP>   # 服务器源码构建并部署（无需本机 Docker）
npm run deploy:status -- --logs                     # 查看本机容器状态
npm run deploy:rollback -- --server root@<IP> --tag <旧tag>
                                                    # 回滚
npm run deploy:clean -- --server root@<IP>          # 清理服务器 Docker 垃圾（安全）
npm run deploy:clean -- --server root@<IP> --deep   # 深度清理（会清理已停止旧容器）
npm run deploy:help                                 # 查看命令帮助
```

服务器上手动操作：

```bash
cd /www/wwwroot/resume-design/deploy
./deploy.sh <tag>              # 拉取 ACR 镜像并启动/更新 resume-web
./deploy.sh --no-pull <tag>    # 使用服务器本地已有镜像（服务器源码构建后）
```

---

## 十三、安全提醒

1. `deploy/web.env` 和 `deploy/server-assets/` 包含 ACR 密码、服务器证书私钥，**不要提交到 Git，不要发给别人**；它们已经加入 `.gitignore`。
2. 不要执行 `docker volume prune`，不要删除 `/www/wwwroot/resume-design` 里的 `certs`、`nav/certs`、`tools/certs`、`tools/dist`、`onenav/certs`、`nginx-nav.conf`，除非你有完整备份。
3. 不要删除 `/www/wwwroot/twonav` 和 `twonav` 容器，它们属于导航站，不是前端镜像的一部分。
4. 清理旧容器前确认新站点已经正常；需要回滚时旧容器和旧镜像 tag 都还在。
