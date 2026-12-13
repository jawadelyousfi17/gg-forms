#!/bin/sh

while true; do
  FILE="/backups/backup_$(date +%Y-%m-%d_%H-%M-%S).sql"

  if pg_dump --clean --if-exists --no-owner --no-privileges > /backups/in_progress.tmp; then
    mv /backups/in_progress.tmp "$FILE"
    echo "Backup OK: $FILE"
    WAIT=86400
  else
    rm -f /backups/in_progress.tmp
    echo "Backup FAILED, trying again in 1 minute"
    WAIT=60
  fi

  find /backups -name "backup_*.sql" -mtime +7 -delete

  sleep "$WAIT"
done