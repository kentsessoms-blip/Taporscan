#!/usr/bin/env bash
set -euo pipefail

# Back up the TapOrScan MySQL database and the Docker uploads volume.
# Run from the repository root on the VPS: ./scripts/backup.sh
# Override BACKUP_DIR or UPLOADS_VOLUME when your Compose project uses different names.

cd "$(dirname "$0")/.."
BACKUP_DIR="${BACKUP_DIR:-./backups}"
UPLOADS_VOLUME="${UPLOADS_VOLUME:-taporscan_uploads}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
TARGET="${BACKUP_DIR}/${STAMP}"

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker is required. Run this on the VPS host." >&2
  exit 1
fi

mkdir -p "$TARGET"
chmod 700 "$TARGET"

echo "Backing up database to ${TARGET}/database.sql.gz"
docker compose exec -T db sh -c 'mysqldump -u root -p"$MYSQL_ROOT_PASSWORD" --single-transaction --routines --triggers --default-character-set=utf8mb4 "$MYSQL_DATABASE"' \
  | gzip -9 > "${TARGET}/database.sql.gz"

echo "Backing up uploads volume ${UPLOADS_VOLUME} to ${TARGET}/uploads.tar.gz"
docker run --rm \
  -v "${UPLOADS_VOLUME}:/data:ro" \
  -v "$(cd "$TARGET" && pwd):/backup" \
  alpine:3.20 \
  tar czf /backup/uploads.tar.gz -C /data .

cat > "${TARGET}/manifest.txt" <<EOF
TapOrScan backup
created_utc=${STAMP}
database=database.sql.gz
uploads=uploads.tar.gz
uploads_volume=${UPLOADS_VOLUME}
restore=./scripts/restore.sh ${TARGET}
EOF
chmod 600 "${TARGET}"/*

echo "Backup complete: ${TARGET}"
echo "Copy this directory off the VPS and test a restore on staging."
