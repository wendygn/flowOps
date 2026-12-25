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

export function defineHarnessConfig<const T extends HarnessConfig>(config: T): T {
  return config;
}
