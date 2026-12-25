export function log(message: string) {
  console.log(`[flowops] ${message}`);
}

export {
  createLensClient,
  getLensClient,
  LENS_OBSERVER_NAME,
  lensObservability,
  type LensClientOptions,
  type LensObservabilityOptions,
  type LensObserverOptions,
} from "./lens.js";
