# 0004 — oxlint and oxfmt for linting and formatting

## Context

We want fast, low-config linting and formatting across the monorepo without an ESLint + Prettier plugin maze.

## Decision

Use OXC tools from the workspace root:

- `oxlint` for linting (`.oxlintrc.json`)
- `oxfmt` for formatting (`.oxfmtrc.json`)

Root scripts are the entry points: `pnpm lint`, `pnpm lint:fix`, `pnpm format`, `pnpm format:check`.

## Consequences

- Configuration lives only at the root; apps and packages do not carry their own lint/format config.
- Generated output (`dist/`) and `routeTree.gen.ts` are ignored.
- CI should run `pnpm format:check` and `pnpm lint` alongside typecheck and build.
