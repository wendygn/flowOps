import type { HarnessConfig } from "./types.js";

export function defineHarnessConfig<const T extends HarnessConfig>(config: T): T {
  return config;
}
