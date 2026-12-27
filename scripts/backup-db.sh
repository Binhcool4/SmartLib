#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
source deployments/.env

BACKUP_DIR="${BACKUP_DIR:-/opt/smartlib/backups}"
mkdir -p "$BACKUP_DIR"

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
OUT_FILE="$BACKUP_DIR/${DB_NAME:-smart_library}_${TIMESTAMP}.sql.gz"

echo "Đang sao lưu MySQL vào $OUT_FILE..."
docker exec smartlib-mysql mysqldump -u root -p"${MYSQL_ROOT_PASSWORD}" "${DB_NAME:-smart_library}" | gzip > "$OUT_FILE"

# Giữ lại 7 bản sao lưu gần nhất
ls -1t "$BACKUP_DIR"/*.sql.gz 2>/dev/null | tail -n +8 | xargs -r rm -f
echo "Sao lưu thành công: $OUT_FILE"
