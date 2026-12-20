#!/bin/sh
set -eu
# Only runs when PostgreSQL initializes an empty volume. Application has no DDL rights.
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  -v app_password="$APP_DB_PASSWORD" -v owner="$POSTGRES_USER" <<'SQL'
SELECT format('CREATE ROLE jaguar_app LOGIN PASSWORD %L', :'app_password') \gexec
GRANT USAGE ON SCHEMA public TO jaguar_app;
ALTER DEFAULT PRIVILEGES FOR ROLE :"owner" IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO jaguar_app;
ALTER DEFAULT PRIVILEGES FOR ROLE :"owner" IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO jaguar_app;
SQL
