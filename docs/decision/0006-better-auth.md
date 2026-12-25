# 0006 — better-auth for email/password auth

## Context

Users need to register with name/email/password and sign in with email/password. We already have Drizzle + Postgres in `@flowops/db` and want the simplest complete auth wiring without building session/password handling ourselves.

## Decision

- Use **better-auth** with the Drizzle adapter (`provider: "pg"`) against `@flowops/db`.
- Auth tables (`user`, `session`, `account`, `verification`) live in `packages/db/src/schema.ts`; migrations are generated with Drizzle Kit.
- API: `apps/api/src/auth.ts` creates the better-auth instance (email + password only); `apps/api/src/index.ts` mounts it at `/api/auth/*` with CORS for `FRONTEND_URL`.
- Frontend: `apps/platform/src/lib/auth-client.ts` exports the client (`baseURL` = `VITE_API_URL` or current origin); routes are `/signin` and `/signup` using `@flowops/ui` `Button`/`Input`.
- Dev: Vite proxies `/api` to `http://localhost:3000`, so the browser talks to the same origin; server trusts `http://localhost:5173`.
- Defaults can be overridden via `DATABASE_URL`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `FRONTEND_URL`, `VITE_API_URL` (see `.env.example`).

Out of scope for now: email verification, forgot password.

## Consequences

- Sign-up creates a `user` row and a `credential` `account` row with the hashed password; sessions are cookie-based.
- The local fallback `BETTER_AUTH_SECRET` is for development only; set a real secret outside local dev.
- `@flowops/ui` exports TypeScript source directly (consumed by Vite); platform CSS uses `@source` so Tailwind picks up UI package classes.
