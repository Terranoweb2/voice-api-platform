#!/bin/bash

set -e

BACKUP_DIR="/opt/backups/voiceapi"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="voiceapi_backup_${TIMESTAMP}.sql"
RETENTION_DAYS=30

echo "💾 Backing up database..."

mkdir -p "$BACKUP_DIR"

# Backup PostgreSQL
docker compose exec -T postgres pg_dump -U voiceapi voiceapi > "$BACKUP_DIR/$BACKUP_FILE"

# Compress
gzip "$BACKUP_DIR/$BACKUP_FILE"

echo "✅ Backup saved: $BACKUP_DIR/$BACKUP_FILE.gz"

# Cleanup old backups
echo "🧹 Cleaning old backups (older than $RETENTION_DAYS days)..."
find "$BACKUP_DIR" -name "*.sql.gz" -mtime +$RETENTION_DAYS -delete

echo "✅ Backup complete!"
