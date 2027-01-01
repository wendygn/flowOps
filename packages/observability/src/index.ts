export function log(message: string) {
  console.log(`[flowops] ${message}`);
}

export {
  createLensClient,
  getLensClient,
  LENS_OBSERVER_NAME,
  lensEvalReporter,
  lensObservability,
} from "./lens.js";
export type {
  LensClientOptions,
  LensEvalReporter,
  LensEvalReporterOptions,
  LensObservabilityOptions,
  LensObserverOptions,
} from "./types.js";
