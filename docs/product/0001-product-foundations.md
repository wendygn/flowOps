# 0001 — Product foundations

## Context

flowOps is being built as a web platform backed by an API, starting from a minimal monorepo. We need a small set of product-level defaults so early features stay consistent.

## Decision

- The product is delivered through one web platform (`apps/platform`) backed by one API (`apps/api`).
- Features are described and organized as business capabilities (modules), not as technical layers.
- Start thin: ship the smallest end-to-end capability, learn from it, then expand.
- Keep the UI utilitarian and consistent with Tailwind defaults; do not build a custom design system until repeated needs appear.
- Product decisions live in `docs/product/` with the same numbered, short-record style as engineering decisions.

## Consequences

- New capability proposals should name the module and the user problem it solves.
- Anything that is only needed by one app stays in that app until a second consumer exists.
- Features that change product behavior should add or update a record in `docs/product/`.
