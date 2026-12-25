# 0007 — Agent runtime with Anvia in `@flowops/agents`

## Context

The product needs agents that can call OpenAI and Anthropic models. Apps should ask for an agent run without knowing provider SDKs, and the package should have clear places for tools, evals, instructions, and helpers.

## Decision

- Use `@anvia/core`, `@anvia/openai`, and `@anvia/anthropic` in `packages/agents`.
- Package layout: `src/core.ts` (model resolution + `runAgent`), `src/harness.ts` (harness config types), `src/tools/`, `src/evals/`, `src/utils/`, `src/index.ts` (public API). The system prompt is markdown loaded from root `harness.config.ts` (see 0010).
- `runAgent(options)` is the app-level entry point: it builds an Anvia `Agent` from options and returns the stream from `agent.stream(input)` (read `stream.textStream` / `stream.result`, or iterate events).
- `prompt` accepts a string or a `Message` (user messages are passed as `prompt`, other roles as `messages`).
- Options include `tools` (defaults to `builtInTools`) and optional `memory` (currently not configured — stays undefined). `maxTurns` defaults to 75.
- Provider defaults: OpenAI `gpt-4o-mini`, Anthropic `claude-haiku-4-5`; override via `provider` + `model`. Default providers read `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` from the environment.
- Apps import only from `@flowops/agents`, never provider SDKs directly (wiring into the API is intentionally deferred).

## Consequences

- Adding tools means adding them under `src/tools/` and exposing them (currently `builtInTools` is empty).
- Evals helpers are re-exported from `@anvia/core/evals` via `src/evals/index.ts`.
- API keys are env-only; never hardcode them. See `.env.example`.
