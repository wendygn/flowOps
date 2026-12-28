import { LensClient } from "@anvia/lens";
import type {
  LensClientOptions,
  LensEvalReporter,
  LensEvalReporterOptions,
  LensObservabilityOptions,
  LensObserverOptions,
} from "./types.js";

export const LENS_OBSERVER_NAME = "lens";

export function createLensClient(options: LensClientOptions = {}): LensClient {
  return new LensClient({
    baseUrl: process.env.ANVIA_LENS_BASE_URL,
    publicKey: process.env.ANVIA_LENS_PUBLIC_KEY,
    secretKey: process.env.ANVIA_LENS_SECRET_KEY,
    serviceName: process.env.ANVIA_LENS_SERVICE_NAME ?? "flowops",
    environment: process.env.ANVIA_LENS_ENVIRONMENT,
    optional: true,
    ...options,
  });
}

let sharedClient: LensClient | undefined;

export function getLensClient(): LensClient {
  sharedClient ??= createLensClient();
  return sharedClient;
}

// Lens is opt-in, so missing env vars yield a no-op observer instead of failing runs.
export function lensObservability(observerOptions?: LensObserverOptions): LensObservabilityOptions {
  const client = getLensClient();

  return {
    observers: { [LENS_OBSERVER_NAME]: client.observer(observerOptions) },
    primaryTrace: LENS_OBSERVER_NAME,
  };
}

// Eval results are attached to the Lens trace produced by `lensObservability()`.
export function lensEvalReporter(options?: LensEvalReporterOptions): LensEvalReporter {
  return getLensClient().evalReporter(options);
}
