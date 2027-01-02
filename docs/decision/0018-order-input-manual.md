# 0018 — Manual order input (orders module + BKL picker)

## Context

Sales need to enter multi-item orders from a phone (PRD 0002 sections 9.1 and 14.2). The repo only had auth, so order, item, and BKL master tables did not exist yet.

## Decision

- DB (`packages/db/src/schema.ts`): `bkls`, `products` (reserved master for later), `orders` (BKL snapshots, `needed_at`, `status` default `diproses`, `created_by`), `order_items` (manual `product_name_snapshot`, `brand`, `motor_type`, nullable `product_id`, `quantity`, `unit`, `urgency`, per-item `needed_at`/`notes`, `sort_order`).
- API module `apps/api/src/modules/orders`: `GET /api/orders/bkls?q=` (active only, max 20), `POST /api/orders/bkls` (sales adds a BKL; `name` required, `code` optional and auto-generated `B-003` when blank), and `POST /api/orders`. All require a better-auth session. Create validates active BKL, stores item fields as entered, and assigns `ORD-00001` inside the insert transaction.
- Platform route `/orders/new` (`apps/platform/src/routes/orders.new.tsx`) with module support in `apps/platform/src/modules/orders/` (`api.ts`, `types.ts`, `hooks/use-debounced-value.ts`). Item entry is manual per item: Barang, Merek (opsional), Nama motor (opsional), Jumlah, Satuan PCS/DUS, plus urgensi and optional fields. Mobile-first accordion cards (one open), BKL bottom sheet with debounced server search and a "Tambah BKL baru" form that immediately selects the new BKL, inline field errors, duplicate warning with Gabung/Biarkan (no auto-merge), and sticky action bar. The customer comes from the selected master BKL, per PRD.
- Local sample master data: `pnpm --filter @flowops/db db:seed` (`packages/db/src/seed.ts`).
- After sign-in/sign-up the user lands on `/orders/new`; `/` redirects to `/orders/new` when signed in and to `/signin` when signed out.
- Desktop table layout from the visual mockup is deferred; cards stay in a centered `max-w-2xl` column on larger screens.

## Consequences

- BKL master must exist before the form is useful locally; seed provides BKL examples. Any signed-in user can add a BKL for now; role restrictions can come with the role system.
- Item entry does not require master barang yet (see product 0004); linking items to master products can return when master barang/alias management exists.
- Adding BKL masters from the UI, order list/detail, and routing tasks are still follow-up work.
- Order snapshots keep old orders readable if master data changes.
