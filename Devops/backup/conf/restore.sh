#!/bin/sh

BACKUP_FILE="$1"

if [ -z "$BACKUP_FILE" ] || [ ! -f "$BACKUP_FILE" ]; then
  echo "Usage: sh backup/conf/restore.sh backup/files/<backup file>.sql"
  exit 1
fi

docker compose stop nextjs

if docker compose exec -T postgres sh -c 'psql -q -o /dev/null -v ON_ERROR_STOP=1 --single-transaction -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < "$BACKUP_FILE"; then
  echo "RESTORE OK"
else
  echo "RESTORE FAILED (the database was not changed)"
fi

docker compose start nextjs