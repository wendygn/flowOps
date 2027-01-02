# 0005 — Drizzle + Postgres in `@flowops/db`

## Context

The API needs a database. We want typed queries close to SQL, plain SQL migrations, and a local database that does not collide with a default Postgres install.

## Decision

- Use Postgres with Drizzle ORM (`drizzle-orm` + `postgres`) in `packages/db`.
- `src/schema.ts` owns table definitions; `src/client.ts` owns the connection (`DATABASE_URL`, defaulting to the local compose URL); `src/index.ts` is the package public API.
- Drizzle Kit (`drizzle.config.ts`) manages migrations in `packages/db/drizzle`, committed to git.
- `packages/db` scripts: `db:generate`, `db:migrate`, `db:seed`, `db:push`, `db:studio`, `db:health-check`. Sample master data for local dev lives in `src/seed.ts`.
- Local Postgres runs via root `docker-compose.yml` on host port **5433** (container 5432) to avoid the standard Postgres port.
- Default local connection string: `postgres://flowops:flowops@localhost:5433/flowops` (see `.env.example`).

## Consequences

- Run `docker compose up -d` then `pnpm --filter @flowops/db db:migrate`.
- Schema changes: edit `src/schema.ts`, then `db:generate` and `db:migrate`; commit the generated migration.
- Production/other environments override `DATABASE_URL`; the local default only applies when it is unset.
- `db:health-check` inserts a row into `health_checks` to verify connectivity.
