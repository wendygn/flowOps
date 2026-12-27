import {
  Agent,
  type AgentInput,
  type AgentStream,
  type MemoryScope,
  type Message,
} from "@anvia/core";
import { anthropic } from "@anvia/anthropic";
import { openai } from "@anvia/openai";
import { builtInTools } from "./tools/index.js";
import type { RunAgentOptions } from "./types.js";

export const DEFAULT_MAX_TURNS = 75;

export function resolveModel(options: RunAgentOptions) {
  if (options.provider === "anthropic") {
    return anthropic(options.model ?? "claude-haiku-4-5");
  }

  return openai(options.model ?? "gpt-4o-mini");
}

function toAgentInput(prompt: string | Message, session?: MemoryScope): AgentInput {
  if (typeof prompt === "string") return { prompt, session };

  if (prompt.role === "user") return { prompt, session };

  return { messages: [prompt] };
}

export function runAgent(options: RunAgentOptions): AgentStream {
  const model = resolveModel(options);

  const agent = new Agent({
    id: options.agentId ?? "default",
    name: options.name ?? "flowOps Agent",
    model,
    instructions: options.instructions,
    tools: options.tools ?? builtInTools,
    memory: options.memory,
    observability: options.observability,
    temperature: options.temperature,
    maxTurns: options.maxTurns ?? DEFAULT_MAX_TURNS,
  });

  return agent.stream(toAgentInput(options.prompt, options.session));
}
