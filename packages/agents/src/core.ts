import {
  Agent,
  type AgentInput,
  type AgentMemoryOptions,
  type AgentOptions,
  type AgentStream,
  type AgentToolInput,
  type MemoryScope,
  type Message,
} from "@anvia/core";
import { anthropic, type AnthropicCompletionModelId } from "@anvia/anthropic";
import { openai, type OpenAICompletionModelId } from "@anvia/openai";
import { builtInTools } from "./tools/index.js";

export const DEFAULT_MAX_TURNS = 75;

export type AgentObservabilityOptions = NonNullable<AgentOptions["observability"]>;

type RunAgentBaseOptions = {
  prompt: string | Message;
  agentId?: string;
  name?: string;
  instructions?: string;
  tools?: readonly AgentToolInput[];
  memory?: AgentMemoryOptions;
  session?: MemoryScope;
  observability?: AgentObservabilityOptions;
  temperature?: number;
  maxTurns?: number;
};

export type RunAgentOptions = RunAgentBaseOptions &
  (
    | { provider?: "openai"; model?: OpenAICompletionModelId }
    | { provider: "anthropic"; model?: AnthropicCompletionModelId }
  );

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

export type {
  AgentMemoryOptions,
  AgentOutcome,
  AgentResponse,
  AgentStream,
  AgentStreamEvent,
  AgentToolInput,
  MemoryScope,
  Message,
} from "@anvia/core";
export type { AnthropicCompletionModelId } from "@anvia/anthropic";
export type { OpenAICompletionModelId } from "@anvia/openai";
