# 0002 — Module-driven API

## Context

The API will grow by business capability, not by technical layer. Layer-first folders (`controllers/`, `services/`, `schemas/`) spread one feature across the codebase and make changes noisy.

## Decision

Organize `apps/api/src` by module:

```
apps/api/src/
  index.ts              # app bootstrap, middleware, mount module routers
  modules/
    <module-name>/
      router.ts         # Hono routes + zValidator wiring
      schema.ts         # zod schemas and inferred types
      service.ts        # business logic and data access
```

- One folder per module, named after the capability (for example `flows`, `users`), not after a layer.
- `router.ts` handles HTTP only: route definitions, validation, status codes, response shape.
- `schema.ts` owns request/response validation with zod.
- `service.ts` owns logic; it must not know about Hono contexts.
- Mount each module's router in `src/index.ts` under `/api/<module-name>` (or the agreed prefix).

## Consequences

- Adding a feature means adding or editing one folder.
- Modules talk to each other through exported service functions, not by importing each other's routers.
- Cross-module shared helpers stay in the module until reused, then move to `packages/*`.
- Keep files in a module only when they exist for it; do not create empty placeholders.
