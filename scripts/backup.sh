#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
umask 077
mkdir -p backups
stamp=$(date -u +%Y%m%dT%H%M%SZ)
temporary=$(mktemp "backups/jaguar-$stamp-XXXXXX.tmp")
backup="${temporary%.tmp}.dump"
docker compose --env-file .env.vps exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$temporary"
test -s "$temporary"
mv "$temporary" "$backup"
echo "Backup creado: $backup"
