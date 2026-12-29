import type {
  AgentMemoryOptions,
  AgentOptions,
  AgentToolInput,
  MemoryScope,
  Message,
  ZodSchema,
} from "@anvia/core";
import type { AnthropicCompletionModelId } from "@anvia/anthropic";
import type { OpenAICompletionModelId } from "@anvia/openai";

export type AgentObservabilityOptions = NonNullable<AgentOptions["observability"]>;

/** OpenRouter model slugs are provider-qualified strings such as `openai/gpt-4o-mini`. */
export type OpenRouterModelId = string;

/** OpenCode Go model slugs are plain ids such as `deepseek-v4.1-flash`. */
export type OpenCodeModelId = string;

export type HarnessReasoningEffort =
  | "none"
  | "minimal"
  | "low"
  | "medium"
  | "high"
  | "xhigh"
  | "max";

export type HarnessModelConfig = {
  id: string;
  client: "openai" | "anthropic" | "opencode" | "openrouter";
  model: string;
  contextWindow: number;
  maxOutputTokens: number;
  reasoningEffort?: HarnessReasoningEffort;
  temperature?: number;
};

export type HarnessConfig = {
  prompt: string;
  defaultModel?: string;
  models: readonly HarnessModelConfig[];
  pluginsPath: string;
};

export type AgentProviderOptions =
  | { provider?: "openai"; model?: OpenAICompletionModelId }
  | { provider: "anthropic"; model?: AnthropicCompletionModelId }
  | { provider: "opencode"; model?: OpenCodeModelId }
  | { provider: "openrouter"; model?: OpenRouterModelId };

type CreateAgentBaseOptions<Output> = {
  agentId?: string;
  name?: string;
  instructions?: string;
  tools?: readonly AgentToolInput[];
  memory?: AgentMemoryOptions;
  observability?: AgentObservabilityOptions;
  outputSchema?: ZodSchema<Output>;
  temperature?: number;
  maxTurns?: number;
};

export type CreateAgentOptions<Output = string> = CreateAgentBaseOptions<Output> &
  AgentProviderOptions;

export type RunAgentOptions<Output = string> = CreateAgentOptions<Output> & {
  prompt: string | Message;
  session?: MemoryScope;
};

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
