#!/usr/bin/env bash
# 在服务器上用源码压缩包构建前端镜像（不需要本机 Docker/WSL，也不需要推送 ACR）
# 用法：./deploy-remote-build.sh <source.tar.gz> <image-tag>
set -euo pipefail

DEPLOY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DEPLOY_DIR"

CONTEXT_TAR="${1:-}"
TAG="${2:-}"
if [ -z "$CONTEXT_TAR" ] || [ -z "$TAG" ]; then
    echo "Usage: $0 <source.tar.gz> <image-tag>" >&2
    exit 1
fi
if [ ! -f "$CONTEXT_TAR" ]; then
    echo "source archive not found: $CONTEXT_TAR" >&2
    exit 1
fi

ENV_FILE="${ENV_FILE:-$DEPLOY_DIR/web.env}"
if [ ! -f "$ENV_FILE" ]; then
    echo "web.env not found: $ENV_FILE" >&2
    exit 1
fi
if ! command -v docker >/dev/null 2>&1; then
    echo "docker not found" >&2
    exit 1
fi

get_env() {
    local key="$1"
    local value
    value="$(grep -E "^${key}=" "$ENV_FILE" | tail -n 1 | cut -d'=' -f2- || true)"
    printf '%s' "$value" | tr -d '\r' | sed -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'$//"
}

ACR_REGISTRY_VALUE="${ACR_REGISTRY:-$(get_env ACR_REGISTRY)}"
ACR_NAMESPACE_VALUE="${ACR_NAMESPACE:-$(get_env ACR_NAMESPACE)}"
ACR_REPOSITORY_VALUE="${ACR_REPOSITORY:-$(get_env ACR_REPOSITORY)}"
case "$ACR_REGISTRY_VALUE$ACR_NAMESPACE_VALUE$ACR_REPOSITORY_VALUE" in
    ""|*改成*|*你的*)
        echo "Please configure ACR_REGISTRY, ACR_NAMESPACE and ACR_REPOSITORY in $ENV_FILE first" >&2
        exit 1
        ;;
esac
IMAGE="${ACR_REGISTRY_VALUE}/${ACR_NAMESPACE_VALUE}/${ACR_REPOSITORY_VALUE}:${TAG}"
LATEST="${ACR_REGISTRY_VALUE}/${ACR_NAMESPACE_VALUE}/${ACR_REPOSITORY_VALUE}:latest"

BUILD_ROOT="$(mktemp -d "${TMPDIR:-/tmp}/resume-web-build.XXXXXX")"
cleanup() {
    rm -rf "$BUILD_ROOT"
}
trap cleanup EXIT

echo "==> Extracting frontend source context"
tar -xzf "$CONTEXT_TAR" -C "$BUILD_ROOT"

cd "$BUILD_ROOT"
echo "==> Building frontend image on server: ${IMAGE}"
echo "    (first build may need to pull node:22-alpine / nginx:alpine, apk install chromium, and pnpm install)"
if ! BUILDX_NO_DEFAULT_ATTESTATIONS=1 docker build -f deploy/Dockerfile -t "$IMAGE" .; then
    echo "docker build failed on server. Check server access to Docker Hub, Alpine apk repos, npm/pnpm registry, and https://maobucv.com (pre-render data)." >&2
    exit 1
fi
docker tag "$IMAGE" "$LATEST"
echo "==> Built locally on server: ${IMAGE}"
