# Architecture rules

- Monorepo layout: deployable code in `apps/*`, shared code in `packages/*`.
- Dependency direction: `apps/*` → `packages/*`. Apps must not import from other apps. Packages must not import from apps.
- Package imports use the package name (`@flowops/ui`), never relative paths across package boundaries. Add internal dependencies with `workspace:*`.
- Keep a package's public surface in `src/index.ts`. Do not import another package's internal files.
- Do not create a shared package until there are at least two real consumers (or the code is clearly infrastructure, like `db`/`observability`).
- Both apps are module-driven: `src/modules/<module-name>/` groups code by business capability. Prefer adding to an existing module over creating a new layer folder.
- Reusable types live in a sibling `types.ts` (per package or module); runtime files import from `./types.js`. Do not declare reusable types inline in implementation files.
- Keep everything ESM (`"type": "module"`) and TypeScript strict.
- Record non-trivial decisions in `docs/decision/` (engineering) or `docs/product/` (product). Keep records short.
- If a rule here stops making sense, change the rule and the decision record in the same change.
