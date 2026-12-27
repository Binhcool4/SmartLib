#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

echo "[1/3] Kéo mã nguồn mới từ GitHub..."
git pull origin main

echo "[2/3] Rebuild và khởi động lại Docker Compose..."
docker compose --env-file deployments/.env -f deployments/docker-compose.yml up -d --build

echo "[3/3] Dọn image cũ để tiết kiệm dung lượng SSD..."
docker image prune -f

docker compose --env-file deployments/.env -f deployments/docker-compose.yml ps
echo "Triển khai hoàn tất!"
