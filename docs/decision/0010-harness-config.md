# 0010 — Root harness config, markdown prompt, and plugins

## Context

We want one root config describing the agent harness (prompt, available models, plugins) and a way to add tools without touching app code. `instruction.ts` hardcoded the system prompt, which should be editable markdown.

## Decision

- Root `harness.config.ts` default-exports `defineHarnessConfig({ prompt, defaultModel, models, pluginsPath })` from `@flowops/agents`.
- `prompt` points to markdown (`./prompts/agent.md`). `packages/agents/src/instruction.ts` is removed; load the prompt with `loadPromptFile(path, rootDir)` (exported from `@flowops/agents`) and pass it as `runAgent({ instructions })`.
- `models` entries declare `{ id, client, model, contextWindow, maxOutputTokens, reasoningEffort?, temperature? }` so available models and their metadata live in one place.
- `pluginsPath` points to `./plugins`. Each plugin is a folder with `manifest.json` (`name`, optional `description`, `version`, `entry` defaulting to `index.ts`) and an entry module exporting a `tools` array of Anvia tools.
- New workspace package `@flowops/plugins-client` exports `loadPlugins(dir)` / `loadPlugin(dir)` returning `{ manifest, dir, tools }`. Tools are passed to `runAgent({ tools })`.
- Example plugin lives at `plugins/example/` (an `echo` tool) to show the shape and verify loading.
- Root is `"type": "module"`; `@anvia/core`, `zod`, and `@flowops/agents` are root devDependencies so root config and plugins resolve imports.

## Consequences

- Changing the system prompt is editing markdown in `prompts/`, not TypeScript.
- Adding a tool = adding a folder under `plugins/` with `manifest.json` and an entry exporting `tools`; no changes inside `packages/agents`.
- Plugin entries are TS modules loaded via dynamic import, so plugin loading runs under a TS-capable runtime (Node 26 native TS or tsx).
- Model metadata is descriptive for now; wiring harness model selection into `runAgent` can iterate later.
