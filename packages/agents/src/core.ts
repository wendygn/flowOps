import {
  Agent,
  type AgentInput,
  type AgentStream,
  type MemoryScope,
  type Message,
} from "@anvia/core";
import { anthropic } from "@anvia/anthropic";
import { openai } from "@anvia/openai";
import { DEFAULT_OPENCODE_MODEL, createOpenCodeProvider } from "./opencode.js";
import { DEFAULT_OPENROUTER_MODEL, createOpenRouterProvider } from "./openrouter.js";
import { builtInTools } from "./tools/index.js";
import type { AgentProviderOptions, CreateAgentOptions, RunAgentOptions } from "./types.js";

export const DEFAULT_MAX_TURNS = 75;

export function resolveModel(options: AgentProviderOptions) {
  if (options.provider === "anthropic") {
    return anthropic(options.model ?? "claude-haiku-4-5");
  }

  if (options.provider === "openrouter") {
    return createOpenRouterProvider()(options.model ?? DEFAULT_OPENROUTER_MODEL);
  }

  if (options.provider === "opencode") {
    return createOpenCodeProvider()(options.model ?? DEFAULT_OPENCODE_MODEL);
  }

  return openai(options.model ?? "gpt-4o-mini");
}

function toAgentInput(prompt: string | Message, session?: MemoryScope): AgentInput {
  if (typeof prompt === "string") return { prompt, session };

  if (prompt.role === "user") return { prompt, session };

  return { messages: [prompt] };
}

export function createAgent<Output = string>(options: CreateAgentOptions<Output>) {
  return new Agent<Output>({
    id: options.agentId ?? "default",
    name: options.name ?? "flowOps Agent",
    model: resolveModel(options),
    instructions: options.instructions,
    tools: options.tools ?? builtInTools,
    memory: options.memory,
    observability: options.observability,
    outputSchema: options.outputSchema,
    temperature: options.temperature,
    maxTurns: options.maxTurns ?? DEFAULT_MAX_TURNS,
  });
}

export function runAgent<Output = string>(options: RunAgentOptions<Output>): AgentStream<Output> {
  const agent = createAgent(options);

  return agent.stream(toAgentInput(options.prompt, options.session));
}
