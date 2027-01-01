# 0011 — Custom OXC rules for formatting and lint

## Context

We want blank lines above and below `if` statements, no nested ternaries, and no conditional spreads. Oxlint supports local ESLint-compatible JS plugins with autofix; oxfmt has no custom-rule/plugin hook, so the spacing rule has to be an autofixable layout rule run alongside formatting.

## Decision

- Keep custom oxlint plugins in root `tooling/` (`tooling/oxlint-plugin.ts`) and register it in `.oxlintrc.json` via `jsPlugins`.
- Rules (plugin name `flowops`):
  - `flowops/blank-line-around-if` — fixable layout rule adding blank lines around `if` statements (else-if chains count as one statement; first/last sibling in a block is exempt).
  - `flowops/no-nested-ternary` — errors on a ternary directly inside another ternary's test/branches.
  - `flowops/no-conditional-spread` — errors on spreading a conditional or logical expression in objects/arrays/JSX.
- Wire the spacing rule into formatting: `pnpm format` runs `oxlint --fix && oxfmt`, and `pnpm format:check` runs `oxlint && oxfmt --check`.
- `pnpm lint` enforces all three rules.

## Consequences

- Formatting now requires the custom lint rule to pass, not oxfmt alone.
- New custom rules belong in `tooling/` and must be registered in `.oxlintrc.json`.
- Violations of the two non-fixable rules must be rewritten manually (no nested ternaries; branch explicitly instead of conditional spread).
