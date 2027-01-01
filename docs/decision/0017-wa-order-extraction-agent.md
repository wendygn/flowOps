# 0017 — WA order extraction agent and Lens-based eval metrics

## Context

We need an agent that turns WhatsApp order chats into ordered rows and an eval suite that proves extraction quality inside Anvia Lens, using the Lens evaluation metric catalog.

## Decision

- Agent code lives in `packages/agents/src/orders/` (`types.ts`, `schema.ts`, `extract.ts`), exported from `@flowops/agents`.
  - `waOrderExtractionSchema` (Zod) is passed as Anvia `outputSchema` so `agent.generate()` returns validated `{ bkl: string, items: WaOrderItem[] }`.
  - `createWaOrderAgent(options)` loads `prompts/wa-order-extraction.md`; `extractWaOrders(chat, options)` runs one chat.
- `createAgent` / `runAgent` are generic and accept `outputSchema` (default output stays `string`).
- Evals live in `packages/agents/src/evals/wa-orders.ts` with cases `wa-v01`..`wa-v05` plus `@`-brand cases `wa-at-06`..`wa-at-11` (including `@N dus`), and run via `pnpm --filter @flowops/agents eval:wa`.
- Metric mapping from Lens built-in metric categories (https://docs.anvia.dev/lens/):
  - Text & structure: `schemaMatch` (`output_schema`), `requiredFields` (`required_fields`), `notBlank` (`not_blank`), `containsAll` (`expected_terms`), `exactMatch` (`item_count`). `schemaMatch` validates the parsed `AgentResponse.output` object (no `parseJson`), while `jsonCorrectness` is reserved for JSON text.
  - Predicate rules: `field_shape`, `order_metadata`, `sequence_order`, `field_values` (checks quantity, satuan, motor, and merek including exact `"semua"` for `@` items and `null` for unbranded non-`@` items), `no_forbidden_terms` (also rejects leaked `@`).
  - Agent trajectories: `maxTurns`, `maxTokens`, `maxDurationMs`.
  - Optional LLM judge: `llmScore` (`extraction_quality`, required: false) via `createJudgeMetrics`.
- The eval runner passes `observability: lensObservability({ captureMode: "full" })` and `reporters: [lensEvalReporter({ includePayloads: true, includeMetadata: true, onMissingTrace: "throw" })]` with `reporterErrorPolicy: "throw"`, so each case must link to a Lens trace and gets prompt/output bodies plus scores attached.

## Consequences

- `schemaMatch` and the predicates gate the suite deterministically; the judge score is informational.
- Run `pnpm --filter @flowops/agents eval:wa` with `OPENCODE_API_KEY` (and optional `ANVIA_LENS_*` vars) to see the traces and eval scores in Lens.
