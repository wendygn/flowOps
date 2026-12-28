import { defineHarnessConfig } from "@flowops/agents";

export default defineHarnessConfig({
  prompt: "./prompts/agent.md",
  defaultModel: "gpt-4o-mini",
  models: [
    {
      id: "gpt-4o-mini",
      client: "openai",
      model: "gpt-4o-mini",
      contextWindow: 128000,
      maxOutputTokens: 16384,
      reasoningEffort: "low",
      temperature: 0.7,
    },
    {
      id: "claude-haiku-4-5",
      client: "anthropic",
      model: "claude-haiku-4-5",
      contextWindow: 200000,
      maxOutputTokens: 64000,
      reasoningEffort: "low",
    },
    {
      id: "opencode-deepseek-v4.1-flash",
      client: "opencode",
      model: "deepseek-v4.1-flash",
      contextWindow: 1000000,
      maxOutputTokens: 384000,
      temperature: 0.7,
    },
    {
      id: "openrouter-gpt-4o-mini",
      client: "openrouter",
      model: "openai/gpt-4o-mini",
      contextWindow: 128000,
      maxOutputTokens: 16384,
      temperature: 0.7,
    },
  ],
  pluginsPath: "./plugins",
});
