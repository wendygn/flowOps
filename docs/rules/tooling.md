# Tooling and workflow rules

- Use pnpm only. Do not commit another lockfile or run npm/yarn installs.
- Root scripts are the standard entry points:
  - `pnpm dev` — run all app dev servers in parallel
  - `pnpm build` — build all projects recursively
  - `pnpm typecheck` — typecheck all projects recursively
  - `pnpm lint` / `pnpm lint:fix` — oxlint
  - `pnpm format` / `pnpm format:check` — oxfmt
- Scope commands to one project with `pnpm --filter @flowops/<name> <script>`.
- Lint/format config lives only at the root (`.oxlintrc.json`, `.oxfmtrc.json`). Do not add per-app lint/format config.
- Add dependencies to the specific package that uses them (`pnpm --filter <name> add <dep>`); root devDependencies are for repo-wide tooling only.
- pnpm 12 blocks unapproved install scripts. If install fails with `ERR_PNPM_IGNORED_BUILDS`, review and approve the named package explicitly (record it in `pnpm-workspace.yaml` via `pnpm approve-builds`), never broadly.
- Generated output (`dist/`, `routeTree.gen.ts`, `node_modules/`) is not committed and not hand-edited.
- Before finishing a change: run `pnpm format` and the relevant typecheck/build; keep diffs focused.
