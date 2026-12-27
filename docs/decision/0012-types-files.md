# 0012 — Reusable types live in `types.ts`

## Context

Type definitions were mixed into runtime modules. As packages and modules grow, shared types should be easy to find without scanning implementation files.

## Decision

- Each package or module keeps its reusable types in a sibling `types.ts`.
- Runtime files import types from `./types.js` and re-export only their public API from `index.ts`.
- External/re-exported types (for example Anvia types) are re-exported through `types.ts` so the package's public type surface is centralized.
- Only create `types.ts` when there are reusable types; do not add empty placeholder files.

## Consequences

- Consumers import types from the package root (`@flowops/agents`); internal files import from `./types.js`.
- Adding a new reusable type means adding it to `types.ts` rather than declaring it in a runtime file.
