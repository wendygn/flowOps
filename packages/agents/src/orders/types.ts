import type { AgentObservabilityOptions, AgentProviderOptions } from "../types.js";

export type WaOrderUnit = "pcs" | "set" | "dus";

export type WaOrderItem = {
  urutan: number;
  namaItem: string;
  merekItem: string | null;
  namaMotor: string | null;
  quantity: number;
  satuan: WaOrderUnit;
  urgen: boolean;
};

export type WaOrderExtraction = {
  bkl: string;
  items: WaOrderItem[];
};

export type CreateWaOrderAgentOptions = AgentProviderOptions & {
  rootDir?: string;
  agentId?: string;
  observability?: AgentObservabilityOptions;
  temperature?: number;
  maxTurns?: number;
};
