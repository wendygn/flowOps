# 0014 — OpenRouter provider and runnable eval suite

## Context

We want to run the agent and its evals on models picked in OpenRouter instead of being tied to OpenAI/Anthropic keys. Nothing in `@flowops/agents` could run an eval: `runAgent` only returns a stream, and there was no eval suite, runner, or script.

## Decision

- OpenRouter is wired through `createOpenAICompatible` from `@anvia/openai` (`src/openrouter.ts`): `OPENROUTER_BASE_URL` defaults to `https://openrouter.ai/api/v1`, key comes from `OPENROUTER_API_KEY`, `X-Title: flowOps`. Missing key throws a clear error before any request.
- `runAgent` accepts `provider: "openrouter"` with an optional `model` slug (default `openai/gpt-4o-mini`). `HarnessModelConfig.client` also accepts `"openrouter"`, and `harness.config.ts` lists one OpenRouter entry.
- `createAgent(options)` builds the Anvia `Agent`; `runAgent` is `createAgent` + `stream`. Evals use `createAgent` because `agentEvalTarget` needs `agent.generate(...)`.
- Evals live in `src/evals/`: `smoke.ts` (cases + metrics) and `run.ts` (runner using `runEvalCli` with `argv: true`). Script: `pnpm --filter @flowops/agents eval`, which builds then runs `dist/evals/run.js` with `--env-file-if-exists=../../.env`.
- `EVAL_MODEL` overrides the model used by evals. System prompt for evals is loaded from root `prompts/agent.md` via `loadPromptFile`.
- `@flowops/agents` re-exports the eval helpers we use (`defineEvalCases`, `printEvalResult`, `runEvalCli`, `agentEvalTarget`, plus existing ones) so apps/evals never import `@anvia/*` directly.

## Consequences

- Running evals only needs `OPENROUTER_API_KEY` in root `.env`; evals fail fast if the key is missing.
- OpenRouter slugs are plain strings (`OpenRouterModelId = string`) because the catalogue changes outside our control.
- New eval suites add cases/metrics files under `src/evals/` and switch `run.ts` to them; real WhatsApp-order cases go there once the extraction agent exists.
