import type { AgentOutcome, AgentResponse } from "@anvia/core";

export function isAgentResponse(outcome: AgentOutcome): outcome is AgentResponse {
  return outcome.type === "response";
}

export { loadPromptFile } from "./prompt.js";
