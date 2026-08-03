# AGENTS.md — Template API (token-efficient handoff)

Read this first. Prefer paths over prose. Do not re-explore the whole repo unless a path is missing.

## What this is

NestJS 11 **monolith API template** (not a product). Bare domain: Health + sample Item + Redis + BullMQ. No auth/Stripe/notifications.

## Stack (locked)

- Node ≥24, npm ≥10 (`.nvmrc`)
- NestJS 11, TypeORM, Postgres 16, Redis 7, BullMQ
- Swagger, Helmet (staging/prod), CORS, Throttler, Pino, Terminus health
- Jest unit (`*.spec.ts` in modules) + e2e (`*.e2e-spec.ts` in modules)
- ESLint/Prettier/cspell/Husky/commitlint (conventional commits)

## Layout (canonical)

```
src/app.module.ts          # wire modules here
src/main.ts                # bootstrap
src/config/                # app, database, redis, env.validation
src/common/                # filters, middleware, swagger
src/core/base/             # BaseService, BaseCrudController (re-exports BaseEntity)
src/database/              # Nest TypeOrmModule wrapper
src/modules/health|item|redis|queue/
database/entities/         # BaseEntity + entities (export index.ts)
database/migrations/
database/seeds/            # empty registry
cli/environment|module/    # env sync + scaffold
test/utils/                # shared e2e helpers ONLY
deploy/RUNBOOK.md
docs/usage-guide.html|pdf|AGENTS.md|assets/shftr-logo.webp
README.md                  # GitHub cover + developer guide
ecosystem.config.cjs       # PM2 → npm run start:dev
docker-compose.yml         # local infra ONLY (pg+redis)
docker-compose.prod.yml    # prod api+pg+redis
```

## Path aliases

`@app/*` `@config/*` `@common/*` `@core/*` `@modules/*` `@database/*` `@entities/*`

Import redis/queue as `@modules/redis/...` and `@modules/queue/...` (no `@redis`/`@queue`).

## Environments

| Env | Branch | Process | DB/Redis | Workflow |
|-----|--------|---------|----------|----------|
| development | develop | PM2 `start:dev` | on host | deploy-develop.yml |
| staging | staging | PM2 `start:dev` | on host | deploy-staging.yml |
| production | main | Docker compose prod | in compose | deploy-production.yml |

- Local infra: `npm run infra:up` → PG `:5433`, Redis `:6380`
- `NODE_ENV`: `development|staging|production|test` (validated)
- GH Environments need: `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_PATH`
- CI (`ci.yml`) is reusable; deploy workflows **must** call it first

## Commands (common)

```bash
npm ci && npm run infra:up && npm run migration:run && npm run start:dev
npm run cli:module -- <name>     # scaffold; YOU wire AppModule
npm run migration:generate -- database/migrations/Name
npm run migration:run
npm run openapi:export           # needs DB/Redis; writes openapi.json
npm run test && npm run test:e2e
npm run lint && npm run build
```

## Conventions — DO

- Put features in `src/modules/<kebab>/`
- Entities in `database/entities/`; export from `database/entities/index.ts`
- Extend `BaseEntity` (soft-delete `deletedAt`, audit `createdBy`/`updatedBy`)
- Use `BaseService.remove` = soft delete; `hardRemove` = hard delete
- `synchronize: false` — migrations only
- Colocate tests: `*.spec.ts` / `*.e2e-spec.ts` beside module code
- Keep `test/` for helpers + jest e2e config only
- Validate new env vars in `env.validation.ts` + `.env.example`
- Conventional commits

## Conventions — DON'T

- Don't add auth/Stripe/Twilio product modules unless asked
- Don't run develop/staging API in Docker (compose infra only locally)
- Don't put tests under `test/e2e` or `test/integration` (removed pattern)
- Don't use `@redis`/`@queue` aliases
- Don't enable TypeORM synchronize
- Don't commit `.env`, `openapi.json`, coverage, `.venv-docs`

## Key APIs / hooks

- Health: `GET /api/health` (Terminus DB+Redis)
- Sample: `/api/items` CRUD (`ItemModule`)
- Queue: `QueueService.enqueueDefault({ message })` — queue name `default`
- Request id: `x-request-id`
- Global filter: `GlobalExceptionFilter`
- Swagger: `/api/docs` when enabled (off in prod by default)

## Scaffold flow

1. `npm run cli:module -- order`
2. Import `OrderModule` in `src/app.module.ts`
3. Generate + run migration
4. Add DTOs + specs in module folder

## CI quality gate

spell → lint → format:check → build → test:cov → test:e2e

## Docs map

| File | Audience |
|------|----------|
| `docs/AGENTS.md` (this) | AI tools — start here |
| `README.md` | GitHub cover + human developer guide |
| `docs/Template-API-Usage-Guide.pdf` | Full usage handbook (download from README) |
| `src/core/README.md` | Core base classes |
| `deploy/RUNBOOK.md` | Deploy/backup ops |

## When changing X, also touch Y

| Change | Also update |
|--------|-------------|
| New env var | `env.validation.ts`, `.env.example`, maybe `app.config` |
| New entity | migration, `entities/index.ts`, module |
| New module | `app.module.ts`, tests, README/AGENTS if public API |
| Deploy topology | workflows, `ecosystem.config.cjs` / compose, RUNBOOK, AGENTS env table |
| Scripts | `package.json`, README scripts table, AGENTS commands |
