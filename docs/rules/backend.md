# Backend rules (`apps/api`)

Stack: Hono, zod, `@hono/zod-validator`, running on Node via `@hono/node-server`.

## Structure

```
apps/api/src/
  index.ts                    # bootstrap, middleware, mount module routers
  modules/<module-name>/
    router.ts                 # Hono routes + validators
    schema.ts                 # zod schemas + inferred types
    service.ts                # business logic and data access
    types.ts                  # reusable module types
```

- Group code by business capability in `src/modules/<module-name>/`. Name modules after the capability, not the layer.
- `router.ts`: HTTP concerns only — paths, `zValidator`, status codes, response shape. No business logic or direct DB access.
- `schema.ts`: zod schema as the source of truth for input/output shapes; export `z.infer` types for reuse.
- `service.ts`: business logic and data access. Takes plain inputs, returns plain values, throws typed/domain errors; never receives a Hono `Context`.
- Mount routers from `src/index.ts`. Keep handlers small and return `c.json(...)` explicitly.
- Validate every request body, query, and params with `zValidator` before touching it.
- Do not import another module's `router.ts` or `schema.ts` internals. Share through exported service functions or move shared contracts to a package.
- Put only module files that actually exist; skip empty files until needed.
- Use `process.env` for server config with sensible defaults (`PORT`, etc.). Backend code may use Node APIs.
- Auth is better-auth: the instance lives in `src/auth.ts` and is mounted at `/api/auth/*` in `src/index.ts`. Do not write custom password hashing or session handling; use better-auth and pull the session via `auth.api.getSession(...)` when a route needs the current user.
- Run `pnpm --filter @flowops/api typecheck` and `pnpm format` before finishing.
