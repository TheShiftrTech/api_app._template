#!/usr/bin/env bash
set -euo pipefail

wait_for_service() {
  local host="$1"
  local port="$2"
  local name="$3"
  local retries="${4:-60}"

  echo "Waiting for ${name} at ${host}:${port}..."
  for ((i = 1; i <= retries; i++)); do
    if (echo >"/dev/tcp/${host}/${port}") >/dev/null 2>&1; then
      echo "${name} is ready"
      return 0
    fi
    sleep 1
  done

  echo "Timed out waiting for ${name}" >&2
  exit 1
}

DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
REDIS_HOST="${REDIS_HOST:-localhost}"
REDIS_PORT="${REDIS_PORT:-6379}"

wait_for_service "${DB_HOST}" "${DB_PORT}" "PostgreSQL"
wait_for_service "${REDIS_HOST}" "${REDIS_PORT}" "Redis"

if [[ "${RUN_MIGRATIONS:-true}" == "true" ]]; then
  echo "Running database migrations..."
  if [[ -f dist/database/data-source.js ]]; then
    npx typeorm migration:run -d dist/database/data-source.js
  else
    npm run migration:run
  fi
fi

if [[ "${RUN_SEEDS:-false}" == "true" ]]; then
  echo "Running database seeds..."
  npm run seed:run
fi

echo "Starting application..."
exec "$@"
