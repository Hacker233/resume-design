# 构建阶段：Node 22 + pnpm + Chromium（build:ssr 预渲染模板需要）
FROM node:22-alpine AS build

WORKDIR /app

ENV NODE_OPTIONS=--max_old_space_size=4096 \
    HUSKY=0 \
    PUPPETEER_SKIP_DOWNLOAD=true \
    PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# 安装 Chromium 及依赖，供 vite build:ssr 的 Puppeteer 预渲染使用
# 注意：Alpine 新版本中 gtk+3.0 触发脚本可能缺少 libXau / libmd / libXdmcp，需显式安装
RUN apk add --no-cache \
      chromium \
      nss \
      freetype \
      harfbuzz \
      ca-certificates \
      ttf-freefont \
      fontconfig \
      libxau \
      libxdmcp \
      libmd \
    && if [ ! -e /usr/bin/chromium-browser ]; then ln -s /usr/bin/chromium /usr/bin/chromium-browser; fi \
    && npm install -g pnpm@10.30.3

COPY package.json pnpm-lock.yaml .npmrc ./
# 跳过 postinstall（husky / puppeteer 浏览器下载），构建阶段使用系统 Chromium
# 使用 BuildKit 缓存挂载复用 pnpm store，减少 lockfile 变化后的依赖重装时间
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --ignore-scripts

COPY . .

# 默认生产构建：build:ssr（生成模板数据 + 预渲染模板页和 sitemap）
# 可通过 --build-arg BUILD_MODE=spa 改为纯 SPA 构建
ARG BUILD_MODE=ssr
ARG PRERENDER_CONCURRENCY=4
ARG PRERENDER_API_BASE=
RUN if [ "$BUILD_MODE" = "spa" ]; then pnpm run build:spa; else \
      PRERENDER_CONCURRENCY="$PRERENDER_CONCURRENCY" \
      PRERENDER_API_BASE="$PRERENDER_API_BASE" \
      pnpm run build:ssr; \
    fi

# 运行阶段：Nginx 静态站点
# 固定使用 Debian 版 nginx 1.31.11：nginx:alpine 在 nginx 1.31.3+ 于部分 Docker 环境存在
# pwrite() "/run/nginx.pid" failed (1: Operation not permitted) 启动失败问题（nginx/docker-nginx#1059）
FROM nginx:1.31.11

COPY --from=build /app/dist /usr/share/nginx/html

# 保证模板目录权限（build:ssr 生成 template 目录，build:spa 时目录可能不存在）
RUN if [ -d /usr/share/nginx/html/template ]; then chmod -R 755 /usr/share/nginx/html/template; fi

EXPOSE 80 443

CMD ["nginx", "-g", "daemon off;"]
