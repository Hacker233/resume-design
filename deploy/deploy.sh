#!/usr/bin/env bash
# 猫步简历前端服务器部署脚本
# 用法：./deploy.sh [--no-pull] [image-tag]
#   --no-pull   不拉取镜像（使用服务器上已构建/已存在的本地镜像）
#   image-tag   不填则使用 web.env 中的 IMAGE_TAG
set -euo pipefail

DEPLOY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DEPLOY_DIR"

ENV_FILE="${ENV_FILE:-$DEPLOY_DIR/web.env}"
COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.yml}"
NO_PULL=0
TAG=""
while [ $# -gt 0 ]; do
    case "$1" in
        --no-pull) NO_PULL=1 ;;
        -h|--help)
            echo "Usage: $0 [--no-pull] [image-tag]"
            exit 0
            ;;
        *) TAG="$1" ;;
    esac
    shift
done

if ! command -v docker >/dev/null 2>&1; then
    echo "docker not found" >&2
    exit 1
fi
if [ ! -f "$ENV_FILE" ]; then
    echo "web.env not found: $ENV_FILE" >&2
    echo "Create it first: cp web.env.example web.env && edit the values" >&2
    exit 1
fi
if [ ! -f "$COMPOSE_FILE" ]; then
    echo "compose file not found: $COMPOSE_FILE" >&2
    exit 1
fi

if docker compose version >/dev/null 2>&1; then
    COMPOSE="docker compose"
elif command -v docker-compose >/dev/null 2>&1; then
    COMPOSE="docker-compose"
else
    echo "docker compose not found" >&2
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
export ACR_REGISTRY="$ACR_REGISTRY_VALUE"
export ACR_NAMESPACE="$ACR_NAMESPACE_VALUE"
export ACR_REPOSITORY="$ACR_REPOSITORY_VALUE"
IMAGE_REPO="${ACR_REGISTRY_VALUE}/${ACR_NAMESPACE_VALUE}/${ACR_REPOSITORY_VALUE}"
REGISTRY="$ACR_REGISTRY_VALUE"

if [ -z "$TAG" ]; then
    TAG="$(get_env IMAGE_TAG)"
    TAG="${TAG:-latest}"
fi
export IMAGE_TAG="$TAG"

if [ "$NO_PULL" != "1" ]; then
    ACR_USERNAME_VALUE="${ACR_USERNAME:-$(get_env ACR_USERNAME)}"
    ACR_PASSWORD_VALUE="${ACR_PASSWORD:-$(get_env ACR_PASSWORD)}"
    if [ -n "$ACR_USERNAME_VALUE" ] && [ -n "$ACR_PASSWORD_VALUE" ]; then
        case "$ACR_USERNAME_VALUE" in
            改成*|your_*) ;;
            *)
                echo "==> Logging in to $REGISTRY as $ACR_USERNAME_VALUE"
                if ! printf '%s' "$ACR_PASSWORD_VALUE" | docker login --username "$ACR_USERNAME_VALUE" --password-stdin "$REGISTRY" >/dev/null; then
                    echo "docker login failed. Check ACR_USERNAME / ACR_PASSWORD in $ENV_FILE" >&2
                    exit 1
                fi
                ;;
        esac
    fi
    echo "==> Pulling ${IMAGE_REPO}:${TAG}"
    if ! $COMPOSE -f "$COMPOSE_FILE" --env-file "$ENV_FILE" pull; then
        echo "docker pull failed. Check ACR login / tag / network" >&2
        exit 1
    fi
fi

echo "==> Starting frontend container (resume-web)"
if ! $COMPOSE -f "$COMPOSE_FILE" --env-file "$ENV_FILE" up -d; then
    echo "" >&2
    echo "!! 启动前端容器失败。若提示 container name \"/resume-web\" is already in use：" >&2
    echo "   说明服务器上存在旧部署创建的 resume-web 容器，请先停止并重命名旧容器（不会删除 nginx 配置/证书）：" >&2
    echo "     docker stop resume-web && docker rename resume-web resume-web-old" >&2
    echo "   然后重新执行部署即可。" >&2
    exit 1
fi

HEALTH_HOST="$(get_env WEB_HEALTH_HOST)"
HEALTH_HOST="${HEALTH_HOST:-maobucv.com}"
HEALTH_URL="$(get_env WEB_HEALTH_URL)"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1/}"
echo "==> Waiting for frontend ready: ${HEALTH_URL} (Host: ${HEALTH_HOST})"
for _ in $(seq 1 30); do
    code="$(curl -s -o /dev/null -w '%{http_code}' -H "Host: ${HEALTH_HOST}" "$HEALTH_URL" || true)"
    if [ -n "$code" ] && [ "$code" != "000" ] && [ "$code" -lt 500 ]; then
        echo "==> Deployed successfully: ${IMAGE_REPO}:${TAG} (HTTP ${code})"
        $COMPOSE -f "$COMPOSE_FILE" --env-file "$ENV_FILE" ps
        echo "Rollback: ./deploy.sh --no-pull <previous-tag> 或交互菜单回滚"
        exit 0
    fi
    sleep 2
done

echo "!! 前端健康检查失败，最近日志：" >&2
$COMPOSE -f "$COMPOSE_FILE" --env-file "$ENV_FILE" logs --tail=100 web >&2 || true
exit 1
