export function log(message: string) {
  console.log(`[flowops] ${message}`);
}

export { createLensClient, getLensClient, LENS_OBSERVER_NAME, lensObservability } from "./lens.js";
export type { LensClientOptions, LensObservabilityOptions, LensObserverOptions } from "./types.js";
