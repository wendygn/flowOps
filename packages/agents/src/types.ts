import type {
  AgentMemoryOptions,
  AgentOptions,
  AgentToolInput,
  MemoryScope,
  Message,
} from "@anvia/core";
import type { AnthropicCompletionModelId } from "@anvia/anthropic";
import type { OpenAICompletionModelId } from "@anvia/openai";

export type AgentObservabilityOptions = NonNullable<AgentOptions["observability"]>;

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
  client: "openai" | "anthropic";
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
