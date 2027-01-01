# AGENTS.md

This file is about how you must work in this repo. It is a set of constraints, not an architecture tour.

## Read docs first

Docs are the source of truth for how this repo is built. Before changing code:

1. Read `docs/rules/architecture.md` for every task.
2. Read the topic rule for what you touch:
   - `docs/rules/frontend.md` — `apps/platform`
   - `docs/rules/backend.md` — `apps/api`
   - `docs/rules/packages.md` — `packages/*`
   - `docs/rules/tooling.md` — scripts, deps, lint, format
3. For context on a decision, read the matching record in `docs/decision/`. For product intent, read `docs/product/`.
4. `docs/README.md` indexes the folders.

If rules conflict with the request or with reality, stop and fix the rule + decision record in the same change instead of silently diverging.

## Update docs when you change reality

- New engineering convention or non-trivial choice → add `docs/decision/NNNN-short-name.md` (next number, lowercase kebab-case name).
- New product behavior or scope decision → add `docs/product/NNNN-short-name.md`.
- Behavior change that contradicts an existing rule → edit the rule and add/update its decision record.
- Keep records short: Context, Decision, Consequences. Do not write essays.
- Do not create docs for routine changes that fit existing rules.

## Structure constraints

- Apps are module-driven: `src/modules/<module-name>/` named after the business capability.
  - `apps/api`: `router.ts`, `schema.ts`, `service.ts`. Router handles HTTP only; service never touches Hono `Context`.
  - `apps/platform`: `components/` (reusable only), `hooks/` (reusable only), `types.ts`. Pages/routes live in `src/routes/`.
- Apps may depend on packages; packages must never depend on apps. Apps must not import from other apps.
- Import workspace packages by name (`@flowops/<name>`), with `workspace:*` when adding internal deps. Public API is `src/index.ts` only.
- Promote code to a shared package only when there is a second real consumer. Keep one-off code where it is used.
- Never hand-edit generated files: `dist/`, `apps/platform/src/routeTree.gen.ts`.
- Harness config lives at root: `harness.config.ts` (models, prompt path, plugins path), prompt markdown in `prompts/`, tools in `plugins/<name>/` (`manifest.json` + entry exporting `tools`, loaded via `@flowops/plugins-client`). Do not hardcode system prompts or plugin tool lists in app code.
- Reusable types belong in `types.ts` per package/module, not inline in runtime files. No nested ternaries; no conditional spread operators; blank lines above and below `if` statements (enforced by `flowops/*` oxlint rules).
- Do not add speculative abstractions, empty placeholder files, or libraries "for later".

## Tooling constraints

- Use pnpm only. Target scripts: `pnpm --filter @flowops/<name> <script>`.
- Root entry points: `pnpm dev`, `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm lint:fix`, `pnpm format`, `pnpm format:check`.
- Root owns lint/format config (`.oxlintrc.json`, `.oxfmtrc.json`); do not add per-project config. Custom oxlint rules live in root `tooling/` and are registered via `jsPlugins`.
- Install deps in the project that uses them. Root devDeps are for repo-wide tooling only.
- Never approve install scripts broadly; if `ERR_PNPM_IGNORED_BUILDS` appears, review the exact package and approve only that one.
- ESM + strict TypeScript everywhere. Avoid `any`.

## Git and PR workflow

- Before starting any task, sync with GitHub: `git fetch origin`, then start the branch from the latest `origin/main` (or rebase an existing branch on `origin/main`). Never work from a stale `main` (see `docs/rules/tooling.md`).
- Never commit on `main`. Start a branch off the latest `origin/main` for every feature, fix, or session: `<type>/<short-name>` (see `docs/rules/tooling.md`).
- Do not push until the user explicitly says "push". Local branches and local commits are fine.
- Never push to `main`, never merge into `main` locally. Integration only through a PR on GitHub that the user merges.
- When the user says "push": confirm the branch is up to date with `origin/main`, push the current branch and open a PR against `main`. Do not push or open a PR unprompted.

## Before finishing

1. Run `pnpm format`.
2. Run relevant `pnpm --filter ... typecheck` (or `pnpm typecheck`) and build for touched projects.
3. Run `pnpm lint`.
4. Confirm the change follows the relevant rule files and that docs were updated if reality changed.
5. Confirm work is on a branch (not `main`) and nothing was pushed.
