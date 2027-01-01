import type { AgentResponse } from "../types.js";
import type { WaOrderExtraction, WaOrderUnit } from "../orders/types.js";

export type WaOrderFieldCheck = {
  term: string;
  quantity?: number;
  satuan?: WaOrderUnit;
  merek?: string | null;
  motor?: string;
};

export type WaOrderEvalExpected = {
  bkl: string;
  itemCount: number;
  urgen: boolean;
  requiredTerms: readonly string[];
  sequence: readonly string[];
  fieldChecks: readonly WaOrderFieldCheck[];
  forbiddenTerms?: readonly string[];
};

export type WaOrderEvalInput = string;
export type WaOrderEvalOutput = AgentResponse<WaOrderExtraction>;
