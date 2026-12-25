# 0009 — Self-hosted Anvia Lens + optional agent tracing

## Context

We want agent tracing/evaluations through Anvia Lens. It is self-hosted, and tracing must be optional so local runs and environments without Lens credentials still work.

## Decision

- Self-host Lens from the repo root with `docker-compose.lens.yml` (official Lens Compose stack: Postgres, ClickHouse, Redis, API, worker, monitor, web) pinned to release `0.23.0`.
- Lens env/secrets live in `.env.lens` (gitignored), templated by `.env.lens.example`; web/UI is exposed on `http://localhost:8080` via `WEB_PORT=8080`. Run with `docker compose -f docker-compose.lens.yml --env-file .env.lens up -d`.
- `@flowops/observability` wraps `@anvia/lens`:
  - `createLensClient(options?)` builds a `LensClient` from `ANVIA_LENS_BASE_URL`, `ANVIA_LENS_PUBLIC_KEY`, `ANVIA_LENS_SECRET_KEY`, `ANVIA_LENS_SERVICE_NAME`, `ANVIA_LENS_ENVIRONMENT`, with `optional: true` (disabled no-op when all vars are absent).
  - `getLensClient()` returns a shared lazy client.
  - `lensObservability(observerOptions?)` returns the agent `observability` option registering the Lens observer as `"lens"` and setting it as `primaryTrace`.
- `runAgent(options)` accepts `observability?: AgentObservabilityOptions` and forwards it to the Anvia `Agent`; tracing is opt-in per call:
  `runAgent({ prompt, observability: lensObservability() })`.

## Consequences

- Setting only some Lens env vars is an error; leave all unset or set all of them.
- Keep the Lens client alive for the process; call `getLensClient().close()` during graceful shutdown to flush telemetry.
- Project key pairs (`pk-lens-...` / `sk-lens-...`) are created in the Lens UI after first-run setup; they are env-only, never committed.
- No agent is traced unless its `runAgent` call passes `observability: lensObservability()`.
