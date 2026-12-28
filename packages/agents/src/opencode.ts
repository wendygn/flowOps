import { randomUUID } from "node:crypto";
import { createOpenAICompatible } from "@anvia/openai";

export const OPENCODE_BASE_URL = "https://opencode.ai/inference/go/openai/v1";

export const DEFAULT_OPENCODE_MODEL = "deepseek-v4.1-flash";

/** OpenCode Go serves OpenAI chat completions and needs a session header per conversation. */
export function createOpenCodeProvider() {
  const apiKey = process.env.OPENCODE_API_KEY;

  if (!apiKey) {
    throw new Error(
      'OPENCODE_API_KEY is not set. Add it to .env or the environment before using provider "opencode".',
    );
  }

  return createOpenAICompatible({
    name: "opencode",
    baseUrl: process.env.OPENCODE_BASE_URL ?? OPENCODE_BASE_URL,
    apiKey,
    api: "chat",
    headers: {
      "x-opencode-session": randomUUID(),
      "x-opencode-client": "flowops",
    },
  });
}
