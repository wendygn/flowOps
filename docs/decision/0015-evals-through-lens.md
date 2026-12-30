# 0015 — Evals report through Anvia Lens

## Context

Evals ran with `runEvalCli` and only printed to stdout. We want every eval result attached to the agent trace in Anvia Lens, so scores live next to the run that produced them. `@anvia/lens` exposes `client.evalReporter()` (an `EvalReporter` from `@anvia/core/evals`) that publishes eval outcomes onto a Lens trace.

## Decision

- `@flowops/observability` exports `lensEvalReporter(options?)` wrapping `getLensClient().evalReporter(options)`, next to `lensObservability()`.
- Evals wire the agent with `observability: lensObservability()` so `agent.generate()` returns `trace` (`observer: "lens"`, `traceId`, `observationId`). `agentEvalTarget` returns that response, and the default eval trace selector picks up `output.trace`.
- `packages/agents/src/evals/run.ts` passes `reporters: [lensEvalReporter()]` to `runEvalCli`, then `await lens.flush()` and `await lens.close()` in a `finally` so scores are exported before exit.
- `@flowops/agents` depends on `@flowops/observability` (`workspace:*`). Evals never import `@anvia/lens` directly.
- Lens stays opt-in: with no `ANVIA_LENS_*` env vars the shared client is disabled, the observer and reporter are no-ops, and evals run normally.

## Consequences

- Local runs without Lens env vars behave as before (stdout only).
- With Lens configured (`ANVIA_LENS_BASE_URL`, `ANVIA_LENS_PUBLIC_KEY`, `ANVIA_LENS_SECRET_KEY`), eval scores appear on the matching Lens trace.
- The eval script needs `OPENCODE_API_KEY` (model, see decision 0016) and, optionally, Lens credentials.
