import path from "node:path";
import { fileURLToPath } from "node:url";
import { createAgent } from "../core.js";
import { loadPromptFile } from "../utils/prompt.js";
import { waOrderExtractionSchema } from "./schema.js";
import type { CreateWaOrderAgentOptions, WaOrderExtraction } from "./types.js";

export const WA_ORDER_AGENT_ID = "wa-order-extractor";

const WA_ORDER_PROMPT_PATH = "prompts/wa-order-extraction.md";
// Resolve from this module's location so the prompt works regardless of process.cwd().
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");

export function createWaOrderAgent(options: CreateWaOrderAgentOptions) {
  const instructions = loadPromptFile(WA_ORDER_PROMPT_PATH, REPO_ROOT);

  return createAgent({
    agentId: WA_ORDER_AGENT_ID,
    name: "WA Order Extractor",
    instructions,
    outputSchema: waOrderExtractionSchema,
    ...options,
  });
}

export async function extractWaOrders(
  chat: string,
  options: CreateWaOrderAgentOptions,
): Promise<WaOrderExtraction> {
  const agent = createWaOrderAgent(options);
  const outcome = await agent.generate({ prompt: chat });

  if (outcome.type !== "response") {
    throw new Error(
      `WA order extraction stopped with outcome "${outcome.type}" instead of a response.`,
    );
  }

  return outcome.output;
}
