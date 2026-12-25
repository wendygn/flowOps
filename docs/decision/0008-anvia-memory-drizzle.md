# 0008 — Durable agent memory with `@anvia/memory-drizzle`

## Context

Anvia agents support session memory, and we already run Drizzle + Postgres in `@flowops/db`. Memory should live in the same database and migration workflow rather than a separate store.

## Decision

- Add `@anvia/memory-drizzle` to `@flowops/db`.
- Generated `packages/db/src/anvia-memory.ts` (via `anvia-memory-drizzle init --write`) re-exports the memory tables; it is included in `drizzle.config.ts` alongside `src/schema.ts`.
- Memory tables (`agent_memory_*`) are created through normal Drizzle migrations.
- `packages/db/src/memory.ts` exports a ready `memoryStore` (`DrizzleMemoryStore` with `drizzleMemorySchema`), re-exported from `@flowops/db`.
- Consumers opt in per run:
  `runAgent({ prompt, session: { sessionId }, memory: { store: memoryStore, savePolicy: "turn" } })`.
- Drizzle Kit scripts that read the schema set `NODE_OPTIONS=--conditions=import` because `@anvia/memory-drizzle` is ESM-only and Drizzle Kit's config/schema loader runs in CJS.

## Consequences

- `pnpm --filter @flowops/db db:generate` and `db:migrate` manage memory tables like any other table.
- `memoryStore.validate()` is a non-mutating check that the memory tables exist.
- Memory is optional in `runAgent` and must be passed explicitly; `session` selects the conversation scope (a non-user `Message` prompt does not carry a session).
