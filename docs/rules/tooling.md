# Tooling and workflow rules

- Use pnpm only. Do not commit another lockfile or run npm/yarn installs.
- Root scripts are the standard entry points:
  - `pnpm dev` — run all app dev servers in parallel
  - `pnpm build` — build all projects recursively
  - `pnpm typecheck` — typecheck all projects recursively
  - `pnpm lint` / `pnpm lint:fix` — oxlint
  - `pnpm format` — `oxlint --fix && oxfmt`; `pnpm format:check` — `oxlint && oxfmt --check`
- Scope commands to one project with `pnpm --filter @flowops/<name> <script>`.
- Lint/format config lives only at the root (`.oxlintrc.json`, `.oxfmtrc.json`). Do not add per-app lint/format config.
- Custom oxlint plugins live in root `tooling/` and are registered via `jsPlugins` in `.oxlintrc.json`. Current `flowops/*` rules: `blank-line-around-if` (autofixable, run by `pnpm format`), `no-nested-ternary`, `no-conditional-spread`. Oxfmt has no custom rule hook, so spacing is enforced through the oxlint layout rule in the format pipeline.
- Add dependencies to the specific package that uses them (`pnpm --filter <name> add <dep>`); root devDependencies are for repo-wide tooling only.
- pnpm 12 blocks unapproved install scripts. If install fails with `ERR_PNPM_IGNORED_BUILDS`, review and approve the named package explicitly (record it in `pnpm-workspace.yaml` via `pnpm approve-builds`), never broadly.
- Generated output (`dist/`, `routeTree.gen.ts`, `node_modules/`) is not committed and not hand-edited.
- Before finishing a change: run `pnpm format` and the relevant typecheck/build; keep diffs focused.

## Git and PR workflow

- Before starting any task, sync with GitHub: `git fetch origin` and start the branch from the latest `origin/main` (`git switch -c <type>/<short-name> origin/main`). Never branch from a stale local `main`.
- When continuing an existing branch, rebase it on `origin/main` (`git rebase origin/main`) before working; resolve conflicts locally. If the branch was already pushed, update it with `git push --force-with-lease` after the rebase.
- Never commit directly on `main`. Every feature, fix, or new session starts a branch off the latest `origin/main` named `<type>/<short-name>` (for example `feat/agent-memory`, `fix/signin-copy`, `docs/git-workflow`).
- Before pushing, confirm the branch is up to date with `origin/main` so the PR does not conflict.
- Do not push until the user explicitly says "push". Local commits are fine; pushing to GitHub is a separate, explicitly requested step.
- Never push to `main` and never merge locally into `main`. Integration happens only through a pull request on GitHub, and the user merges it.
- Pushing means: push the current branch, then open a PR against `main` with a short summary of the change and how it was verified. Do not open a PR before the user says "push".
