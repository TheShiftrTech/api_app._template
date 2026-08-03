# Deploy & ops runbook

## Environments

| Environment | Branch    | GitHub Environment | Runtime                                      |
| ----------- | --------- | ------------------ | -------------------------------------------- |
| develop     | `develop` | `develop`          | PM2 + `npm run start:dev` (DB/Redis on host) |
| staging     | `staging` | `staging`          | PM2 + `npm run start:dev` (DB/Redis on host) |
| production  | `main`    | `production`       | Docker Compose (`docker-compose.prod.yml`)   |

Configure repository **Environments** in GitHub Settings with separate secrets per environment:

- `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_PATH` (all)
- Production may reuse the same names against the prod host

## Postgres backups (staging / production)

Daily logical backup example (cron on the DB host):

```bash
#!/usr/bin/env bash
set -euo pipefail
STAMP="$(date +%Y%m%d_%H%M%S)"
BACKUP_DIR="/var/backups/postgres"
mkdir -p "${BACKUP_DIR}"
pg_dump -Fc -h 127.0.0.1 -U postgres template > "${BACKUP_DIR}/template_${STAMP}.dump"
# Retain 14 days
find "${BACKUP_DIR}" -type f -name 'template_*.dump' -mtime +14 -delete
```

Restore:

```bash
pg_restore -h 127.0.0.1 -U postgres -d template --clean --if-exists /path/to/template_YYYYMMDD.dump
```

Store dumps off-box (S3, another region, etc.) for production. Test restore quarterly.

## Migrations

- Develop / staging: deploy workflow runs `npm run migration:run` before PM2 reload
- Production: `scripts/entrypoint.sh` runs migrations when `RUN_MIGRATIONS=true`

## Health

`GET /api/health` — Terminus check for Postgres + Redis. Point load balancers / nginx at this path.
