# 0001 — pnpm workspace monorepo

## Context

flowOps has a backend API, a web platform, and shared code (agents, UI, observability, db). We want one repo, one lockfile, and simple linking between projects.

## Decision

Use a single pnpm workspace:

- `apps/*` for deployable/runnable apps (`api`, `platform`)
- `packages/*` for shared workspace packages (`agents`, `ui`, `observability`, `db`)
- the workspace root pins pnpm via `packageManager` and owns cross-cutting tooling (lint, format, recursive scripts)

We do not add a task orchestrator (Turborepo, Nx) or a shared base tsconfig until there is a concrete need.

## Consequences

- One `pnpm install`, one `pnpm-lock.yaml`.
- Workspace packages are referenced as `@flowops/<name>`; use the `workspace:` protocol when adding internal dependencies.
- Root scripts (`pnpm dev`, `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm format`) are the default entry points.
- pnpm 12 requires approving dependency build scripts (for example `esbuild`) in `pnpm-workspace.yaml`.
