# 0016 — OpenCode Go provider for evals

## Context

Evals need a working model key now. We only have an OpenCode Go key (`oc_sk_...`) today; the OpenRouter key is reserved for when the app actually calls models. OpenCode Go exposes an OpenAI-compatible chat endpoint at `https://opencode.ai/inference/go/openai/v1`, but it rejects requests without a per-conversation `x-opencode-session` header (400).

## Decision

- Add an `opencode` provider to `@flowops/agents` (`src/opencode.ts`): `createOpenAICompatible` against `OPENCODE_BASE_URL` (default `https://opencode.ai/inference/go/openai/v1`), key from `OPENCODE_API_KEY`, headers `x-opencode-session: <uuid>` (one per provider instance) and `x-opencode-client: flowops`. Default model `deepseek-v4.1-flash`; `EVAL_MODEL` overrides it.
- `resolveModel` accepts `provider: "opencode"` (`OpenCodeModelId = string`), `HarnessModelConfig.client` includes `"opencode"`, and `harness.config.ts` lists `opencode-deepseek-v4.1-flash`.
- Evals (`src/evals/run.ts`) use `provider: "opencode"` and read the key from root `.env`. The OpenRouter provider stays as-is for app use.
- OpenCode keys are never committed: root `.env` is gitignored and `.env.example` documents `OPENCODE_API_KEY`.

## Consequences

- `pnpm --filter @flowops/agents eval` runs with only `OPENCODE_API_KEY` set.
- OpenRouter remains wired (`provider: "openrouter"`, `OPENROUTER_API_KEY`) but unused by evals.
- The session header is fixed per provider instance; if the app later needs one session per request, the provider must accept a session id per run instead.
