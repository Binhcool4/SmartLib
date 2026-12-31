#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

echo "[1/3] Kéo mã nguồn mới từ GitHub..."
PULL_OK=0
for attempt in 1 2 3; do
  if git -c http.version=HTTP/1.1 -c http.postBuffer=524288000 -c http.lowSpeedLimit=1000 -c http.lowSpeedTime=30 pull --ff-only origin main; then
    PULL_OK=1
    break
  fi
  echo "Thử lại git pull (lần $attempt/3) sau 5 giây..."
  sleep 5
done

if [ "$PULL_OK" -ne 1 ]; then
  echo "Lỗi: Không thể kéo mã nguồn từ GitHub sau 3 lần thử."
  exit 1
fi

echo "[2/3] Rebuild và khởi động lại Docker Compose..."
docker compose --env-file deployments/.env -f deployments/docker-compose.yml up -d --build

echo "[3/3] Dọn image cũ để tiết kiệm dung lượng SSD..."
docker image prune -f

docker compose --env-file deployments/.env -f deployments/docker-compose.yml ps
echo "Triển khai hoàn tất!"
