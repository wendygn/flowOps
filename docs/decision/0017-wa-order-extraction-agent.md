# 0017 — WA order extraction agent and Lens-based eval metrics

## Context

We need an agent that turns WhatsApp order chats into ordered rows and an eval suite that proves extraction quality inside Anvia Lens, using the Lens evaluation metric catalog.

## Decision

- Agent code lives in `packages/agents/src/orders/` (`types.ts`, `schema.ts`, `extract.ts`), exported from `@flowops/agents`.
  - `waOrderExtractionSchema` (Zod) is passed as Anvia `outputSchema` so `agent.generate()` returns validated `{ bkl: string, items: WaOrderItem[] }`.
  - `createWaOrderAgent(options)` loads `prompts/wa-order-extraction.md`; `extractWaOrders(chat, options)` runs one chat.
- `createAgent` / `runAgent` are generic and accept `outputSchema` (default output stays `string`).
- Evals live in `packages/agents/src/evals/wa-orders.ts` with cases `wa-v01`..`wa-v05` and run via `pnpm --filter @flowops/agents eval:wa`.
- Metric mapping from Lens built-in metric categories:
  - Text & structure: `schemaMatch` (`output_schema`), `requiredFields` (`required_fields`), `notBlank` (`not_blank`), `containsAll` (`expected_terms`), `exactMatch` (`item_count`).
  - Custom judgments: `predicate` rules for `field_shape`, `order_metadata`, `sequence_order`, `field_values`, `no_forbidden_terms`.
  - Agent trajectories: `maxTurns`, `maxTokens`, `maxDurationMs`.
  - Optional LLM judgment: `llmScore` (`extraction_quality`, required: false) via `createJudgeMetrics`.
- The eval runner passes `observability: lensObservability({ captureMode: "full" })` and `reporters: [lensEvalReporter({ includePayloads: true, includeMetadata: true })]` so each case produces a Lens trace with prompt/output bodies and scores attached (Lens defaults to `safe` capture, which hides prompt/response bodies).

## Consequences

- `schemaMatch` and the predicates gate the suite deterministically; the judge score is informational.
- Run `pnpm --filter @flowops/agents eval:wa` with `OPENCODE_API_KEY` (and optional `ANVIA_LENS_*` vars) to see the traces and eval scores in Lens.
