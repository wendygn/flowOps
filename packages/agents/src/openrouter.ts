import { createOpenAICompatible } from "@anvia/openai";

export const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

export const DEFAULT_OPENROUTER_MODEL = "openai/gpt-4o-mini";

/** OpenRouter speaks the OpenAI chat protocol, so it plugs in as an OpenAI-compatible provider. */
export function createOpenRouterProvider() {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error(
      'OPENROUTER_API_KEY is not set. Add it to .env or the environment before using provider "openrouter".',
    );
  }

  return createOpenAICompatible({
    name: "openrouter",
    baseUrl: process.env.OPENROUTER_BASE_URL ?? OPENROUTER_BASE_URL,
    apiKey,
    api: "chat",
    headers: { "X-Title": "flowOps" },
  });
}
