#!/usr/bin/env bash
set -e

cd "$(dirname "$0")/.."

echo "========================================"
echo "ZakoInn database reset"
echo "========================================"
echo "This script will DROP and recreate database: zakoinn"
echo

DB_USER="root"
DB_PASSWORD=""

if [ -f ".env" ]; then
  DB_USER_FROM_ENV=$(grep -E '^DB_USER=' .env | tail -n 1 | cut -d '=' -f 2- || true)
  DB_PASSWORD_FROM_ENV=$(grep -E '^DB_PASSWORD=' .env | tail -n 1 | cut -d '=' -f 2- || true)

  if [ -n "$DB_USER_FROM_ENV" ]; then
    DB_USER="$DB_USER_FROM_ENV"
  fi

  if [ -n "$DB_PASSWORD_FROM_ENV" ]; then
    DB_PASSWORD="$DB_PASSWORD_FROM_ENV"
  fi
fi

echo "MySQL user: $DB_USER"

if [ -n "$DB_PASSWORD" ]; then
  mysql --default-character-set=utf8mb4 -u "$DB_USER" -p"$DB_PASSWORD" < scripts/reset-db.sql
else
  mysql --default-character-set=utf8mb4 -u "$DB_USER" -p < scripts/reset-db.sql
fi

echo
echo "Database reset finished."
echo
echo "Starting backend..."
npm start
