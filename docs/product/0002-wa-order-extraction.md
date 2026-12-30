# 0002 — WhatsApp chat to ordered order items

## Context

Shops send orders as free-form WhatsApp chats (multiple messages, corrections, questions, shorthand). The platform needs a stable, ordered list of order items per chat so the team can process orders without re-reading every message.

## Decision

- Output shape: `{ bkl, items }` — `bkl` (shop/customer) appears once at the top, and each item has `urutan`, `namaItem`, `merekItem` (nullable), `namaMotor` (nullable), `quantity`, `satuan` (`pcs` | `set` | `dus`), `urgen`.
- `urutan` follows the final order sequence in the chat.
- Mid-chat corrections update the item instead of creating duplicates.
- Questions, greetings, and price checks never become order items.
- A leading `@` before the quantity (for example `@2 blok Supra X 125`) means the customer wants that item for every brand: `merekItem` is `"semua"`, and the `@` is not part of quantity/item/motor. Items without `@` and without an explicit brand keep `merekItem: null`.
- `urgen` is `true` when delivery/pickup is requested for today or tomorrow morning (before 12:00, including "besok jam 10"), otherwise `false`.

## Consequences

- Extracted output is JSON validated against a Zod schema before use.
- Evaluation cases live in `@flowops/agents` and report to Anvia Lens (`wa-order-extraction` suite).
