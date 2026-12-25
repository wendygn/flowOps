# Frontend rules (`apps/platform`)

Stack: React, Vite, TanStack Router (file-based), Tailwind CSS v4.

## Structure

```
apps/platform/src/
  routes/                     # pages, file-based routes
  modules/<module-name>/
    components/               # reusable components only
    hooks/                     # reusable hooks only
    types.ts                  # module types
```

- Page/route components belong in `src/routes/`. Route files should stay thin: read params/search, call module hooks, render module components.
- `components/` is for components reused within (or beyond) the module. One-off JSX stays in the route file or its owning component. A component used once is not reusable.
- `hooks/` is for hooks reused in more than one place. One-off state/effects stay in the component.
- Name route files with TanStack Router conventions (for example `index.tsx`, `flows.$flowId.tsx`) and never hand-edit `routeTree.gen.ts`.
- Use `Link`, `useParams`, `useSearch`, and navigation helpers from `@tanstack/react-router`; do not hand-roll history or query parsing.

## Implementation

- Style with Tailwind utility classes. Shared visual primitives go to `@flowops/ui` only after a second consumer appears.
- Use the shared auth client from `src/lib/auth-client.ts` (`authClient.signUp.email`, `authClient.signIn.email`, `authClient.useSession`); do not call auth endpoints with raw `fetch`. Vite proxies `/api` to the API in dev.
- No global state library by default. Prefer local state, then URL state, and lift only when needed.
- Keep API calls in module hooks (or a small module API helper) and type them explicitly; do not fetch directly inside presentational components.
- Use `type` imports (`import type { ... }`) where possible; `verbatimModuleSyntax` is enabled.
- Avoid `any`; prefer `unknown` plus narrowing.
- Use Vite env vars (`import.meta.env.VITE_*`) for browser-exposed configuration. Never expose secrets.
- Run `pnpm --filter @flowops/platform typecheck` and `pnpm format` before finishing. Verify UI changes with `pnpm --filter @flowops/platform dev`.
