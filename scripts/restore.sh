#!/usr/bin/env bash
set -euo pipefail

# Restore a TapOrScan backup created by scripts/backup.sh.
# Usage: ./scripts/restore.sh backups/20260101T000000Z
# DESTRUCTIVE: stops the app and replaces the current database and uploads.

cd "$(dirname "$0")/.."
SOURCE="${1:-}"
UPLOADS_VOLUME="${UPLOADS_VOLUME:-taporscan_uploads}"

if [[ -z "$SOURCE" ]]; then
  echo "Usage: $0 <backup-directory>" >&2
  exit 1
fi
if [[ ! -f "${SOURCE}/database.sql.gz" || ! -f "${SOURCE}/uploads.tar.gz" ]]; then
  echo "Backup is missing database.sql.gz or uploads.tar.gz." >&2
  exit 1
fi
if [[ "${CONFIRM_RESTORE:-}" != "YES" ]]; then
  echo "This replaces the current database and uploads."
  echo "Re-run with CONFIRM_RESTORE=YES to continue:"
  echo "  CONFIRM_RESTORE=YES $0 ${SOURCE}"
  exit 1
fi
if ! command -v docker >/dev/null 2>&1; then
  echo "Docker is required. Run this on the VPS host." >&2
  exit 1
fi

echo "Stopping the app"
docker compose stop app

echo "Restoring database"
gunzip -c "${SOURCE}/database.sql.gz" \
  | docker compose exec -T db sh -c 'mysql -u root -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"'

echo "Restoring uploads into ${UPLOADS_VOLUME}"
docker run --rm \
  -v "${UPLOADS_VOLUME}:/data" \
  -v "$(cd "$SOURCE" && pwd):/backup:ro" \
  alpine:3.20 \
  sh -c 'rm -rf /data/* && tar xzf /backup/uploads.tar.gz -C /data'

echo "Starting the app"
docker compose start app
echo "Restore complete. Verify /api/health and a sample business profile."
