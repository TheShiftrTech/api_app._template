<p align="center">
  <img src="docs/assets/shftr-logo.webp" alt="SHFTR" width="280" />
</p>

<h1 align="center">Template API</h1>

<p align="center">
  <strong>NestJS monolith starter</strong> by <a href="https://github.com/shftr">SHFTR</a><br />
  Postgres · Redis · BullMQ · TypeORM · Swagger · PM2 · Docker
</p>

<p align="center">
  <a href="./docs/Template-API-Usage-Guide.pdf">
    <img
      src="https://img.shields.io/badge/Download-Usage%20Guide%20(PDF)-2563EB?style=for-the-badge&labelColor=0F172A"
      alt="Download Usage Guide PDF"
    />
  </a>
  &nbsp;
  <a href="./docs/AGENTS.md">
    <img
      src="https://img.shields.io/badge/AI-Handoff%20(AGENTS.md)-64748B?style=for-the-badge&labelColor=0F172A"
      alt="AI handoff"
    />
  </a>
  &nbsp;
  <a href="./deploy/RUNBOOK.md">
    <img
      src="https://img.shields.io/badge/Ops-Deploy%20Runbook-475569?style=for-the-badge&labelColor=0F172A"
      alt="Deploy runbook"
    />
  </a>
</p>

<p align="center">
  <a href="./docs/Template-API-Usage-Guide.pdf"><strong>Click here to open / download the full Usage Guide (PDF)</strong></a>
</p>

---

## Why this template

A production-shaped NestJS API skeleton: validated env config, Terminus health (Postgres + Redis), global Redis + BullMQ, soft-delete `BaseEntity`, scaffolding CLI, CI-gated deploys, and clear env split:

| | **develop** | **staging** | **production** |
|---|---|---|---|
| Branch | `develop` | `staging` | `main` |
| App | PM2 + `start:dev` | PM2 + `start:dev` | Docker Compose |
| Data stores | On the server | On the server | `docker-compose.prod.yml` |
| Local infra | `npm run infra:up` (PG + Redis only) | — | — |

Domain features (auth, billing, etc.) are intentionally omitted — add them as project modules.

---

## Requirements

- **Node.js** 24+ · **npm** 10+ (see `.nvmrc`)
- **Docker** — local Postgres/Redis; production API stack
- **PM2** — develop & staging servers

---

## Quick start

```bash
cp .env.example .env
npm ci
npm run infra:up          # Postgres :5433 · Redis :6380
# align DB_PORT / REDIS_PORT in .env with compose if needed
npm run migration:run
npm run start:dev         # or: npm run dev
```

| Resource | URL |
|---|---|
| API | `http://localhost:<APP_PORT>/api` |
| Swagger (non-prod by default) | `http://localhost:<APP_PORT>/api/docs` |
| Health | `GET /api/health` |

---

## Stack

| Area | Choice |
|---|---|
| Framework | NestJS 11 |
| ORM / DB | TypeORM · PostgreSQL 16 |
| Cache / queues | Redis 7 · BullMQ |
| API docs | Swagger / OpenAPI |
| Security & ops | Helmet · CORS · Throttler · Pino · Terminus |
| Quality | Jest · ESLint · Prettier · cspell · Husky · commitlint |
| Deploy | GitHub Actions · PM2 · Docker |

---

## Project layout

```
src/
  modules/
    health/          # Terminus: Postgres + Redis
    redis/           # Global ioredis client
    queue/           # BullMQ default queue + processor
  common/            # filters, middleware, swagger
  core/base/         # BaseEntity, BaseService, BaseCrudController
  config/            # app, database, redis, env validation
  database/          # Nest TypeORM wrapper
database/
  entities/          # Canonical entities (+ BaseEntity)
  migrations/
  seeds/             # Empty registry (hook documented)
cli/
  environment/       # Sync .env → .env.example
  module/            # Scaffold feature module + entity
test/utils/          # Shared e2e helpers only
deploy/              # nginx example + RUNBOOK
docs/                # Usage PDF, AGENTS.md, assets
```

**Path aliases:** `@app` · `@config` · `@common` · `@core` · `@modules` · `@database` · `@entities`

---

## Adding a feature module

```bash
npm run cli:module -- order
```

1. Import `OrderModule` in `src/app.module.ts`
2. Generate migration:  
   `npm run migration:generate -- database/migrations/CreateOrdersTable`
3. Run: `npm run migration:run`
4. Add DTOs under `src/modules/order/dto/`
5. Colocate tests: `*.spec.ts` / `*.e2e-spec.ts` next to the module

`BaseEntity` includes `id`, timestamps, soft-delete (`deletedAt`), and optional audit (`createdBy`, `updatedBy`).  
`BaseService.remove` soft-deletes; use `hardRemove` for a permanent delete.

**Queues:** `QueueService.enqueueDefault({ message })` — BullMQ on Redis (`default` queue).

---

## Scripts

| Script | Purpose |
|---|---|
| `npm run infra:up` / `infra:down` | Local Postgres + Redis |
| `npm run dev` / `start:dev` | Watch mode |
| `npm run build` / `start:prod` | Production build / run |
| `npm run migration:*` / `seed:run` | TypeORM migrations & seeds |
| `npm run cli:module -- <name>` | Scaffold module + entity |
| `npm run openapi:export` | Write `openapi.json` (needs DB/Redis) |
| `npm run test` / `test:cov` / `test:e2e` | Unit + e2e (specs live in modules) |
| `npm run lint` / `format` / `spell` | Quality gates |

```bash
# Production stack (local smoke)
docker compose -f docker-compose.prod.yml --env-file .env up -d --build

# PM2 (server)
PM2_APP_NAME=template-api_develop pm2 start ecosystem.config.cjs
```

---

## Environments & deploy

`.env.example` includes commented **staging** / **production** sections.  
Husky pre-commit syncs keys from `.env` → `.env.example` (values cleared).

### GitHub Environments

Create Environments `develop`, `staging`, and `production` with:

`DEPLOY_HOST` · `DEPLOY_USER` · `DEPLOY_SSH_KEY` · `DEPLOY_PATH`

- **CI** (`ci.yml`) runs on every PR (spell → lint → format → build → tests).
- **Deploy** workflows call CI first, then SSH deploy only if green.
- Develop / staging: migrate → PM2 via `ecosystem.config.cjs`.
- Production: `docker-compose.prod.yml` (migrations via entrypoint).

```mermaid
flowchart LR
  PR[Pull_Request] --> CI[ci.yml]
  develop[push_develop] --> DeployDev[deploy-develop]
  staging[push_staging] --> DeployStg[deploy-staging]
  main[push_main] --> DeployProd[deploy-production]
  DeployDev --> CI
  DeployStg --> CI
  DeployProd --> CI
  DeployDev --> PM2Dev[PM2_start_dev]
  DeployStg --> PM2Stg[PM2_start_dev]
  DeployProd --> Docker[compose_prod]
```

Backups & nginx: see **[deploy/RUNBOOK.md](./deploy/RUNBOOK.md)**.

---

## Documentation

| Doc | Audience |
|---|---|
| **[Usage Guide (PDF)](./docs/Template-API-Usage-Guide.pdf)** | Full handbook — [download](./docs/Template-API-Usage-Guide.pdf) |
| **[docs/AGENTS.md](./docs/AGENTS.md)** | Token-efficient handoff for AI tools |
| **[deploy/RUNBOOK.md](./deploy/RUNBOOK.md)** | Deploy, health, Postgres backups |
| **[docs/usage-guide.html](./docs/usage-guide.html)** | PDF source (regenerate via `docs/README.md`) |

---

## Conventions (short)

- Features live under `src/modules/<kebab>/`
- Entities under `database/entities/` — export from `index.ts`
- `synchronize: false` — migrations only
- Specs next to code; `test/` is helpers + e2e Jest config only
- Conventional commits (commitlint)
- New env vars → `env.validation.ts` + `.env.example`

---

<p align="center">
  <sub>Built by <strong>SHFTR</strong> · Template API</sub>
</p>
