#!/bin/bash
set -e

# HCU Platform PostgreSQL Backup Script
# Usage: ./backup-db.sh [retention-days]
# Default retention: 30 days

RETENTION_DAYS="${1:-30}"
BACKUP_DIR="${BACKUP_DIR:-.}/backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/hcu_backup_$TIMESTAMP.sql.gz"

# Database connection details
DB_HOST="${DATABASE_HOST:-localhost}"
DB_PORT="${DATABASE_PORT:-5432}"
DB_NAME="${DATABASE_NAME:-hcu_registry}"
DB_USER="${DATABASE_USER:-hcu_user}"

# S3 configuration (optional)
S3_BUCKET="${S3_BUCKET:-}"
S3_PREFIX="${S3_PREFIX:-hcu-backups}"
AWS_REGION="${AWS_REGION:-eu-central-1}"

echo "==== HCU Platform PostgreSQL Backup ===="
echo "Timestamp: $TIMESTAMP"
echo "Database: $DB_NAME"
echo "Host: $DB_HOST"
echo "Retention: $RETENTION_DAYS days"
echo ""

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Perform backup
echo "Starting backup..."
pg_dump \
    --host="$DB_HOST" \
    --port="$DB_PORT" \
    --username="$DB_USER" \
    --no-password \
    --format=plain \
    --compress=9 \
    --verbose \
    --file="$BACKUP_FILE" \
    "$DB_NAME"

BACKUP_SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
echo "Backup completed: $BACKUP_FILE ($BACKUP_SIZE)"

# Upload to S3 if configured
if [ -n "$S3_BUCKET" ]; then
    echo "Uploading backup to S3..."
    aws s3 cp "$BACKUP_FILE" \
        "s3://$S3_BUCKET/$S3_PREFIX/$TIMESTAMP.sql.gz" \
        --region "$AWS_REGION" \
        --metadata "timestamp=$TIMESTAMP,database=$DB_NAME" \
        --sse AES256

    echo "Backup uploaded to S3: s3://$S3_BUCKET/$S3_PREFIX/$TIMESTAMP.sql.gz"

    # Clean up old S3 backups
    echo "Removing backups older than $RETENTION_DAYS days from S3..."
    CUTOFF_DATE=$(date -d "$RETENTION_DAYS days ago" +%Y-%m-%d 2>/dev/null || date -v-${RETENTION_DAYS}d +%Y-%m-%d)

    aws s3 ls "s3://$S3_BUCKET/$S3_PREFIX/" --region "$AWS_REGION" | while read -r line; do
        FILE_DATE=$(echo "$line" | awk '{print $1}')
        FILE_NAME=$(echo "$line" | awk '{print $4}')

        if [[ "$FILE_DATE" < "$CUTOFF_DATE" && ! -z "$FILE_NAME" ]]; then
            echo "Deleting old backup: $FILE_NAME"
            aws s3 rm "s3://$S3_BUCKET/$S3_PREFIX/$FILE_NAME" --region "$AWS_REGION"
        fi
    done
fi

# Clean up old local backups
echo "Removing local backups older than $RETENTION_DAYS days..."
find "$BACKUP_DIR" -name "hcu_backup_*.sql.gz" -type f -mtime "+$RETENTION_DAYS" -delete

# Verify backup integrity
echo "Verifying backup integrity..."
if gzip -t "$BACKUP_FILE"; then
    echo "Backup integrity check: PASSED"
else
    echo "Backup integrity check: FAILED"
    exit 1
fi

# Create checksum
SHA256_CHECKSUM=$(sha256sum "$BACKUP_FILE" | awk '{print $1}')
echo "$SHA256_CHECKSUM" > "$BACKUP_FILE.sha256"
echo "Checksum: $SHA256_CHECKSUM"

echo ""
echo "==== Backup Summary ===="
echo "File: $BACKUP_FILE"
echo "Size: $BACKUP_SIZE"
echo "Checksum: $SHA256_CHECKSUM"
echo "Status: SUCCESS"
echo ""

# Log backup event
LOG_FILE="$BACKUP_DIR/backup-history.log"
echo "$(date '+%Y-%m-%d %H:%M:%S') - Backup completed: $BACKUP_FILE ($BACKUP_SIZE) - Checksum: $SHA256_CHECKSUM" >> "$LOG_FILE"
