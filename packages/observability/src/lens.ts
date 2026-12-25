import type { AgentOptions } from "@anvia/core";
import { LensClient, type LensClientOptions, type LensObserverOptions } from "@anvia/lens";

export const LENS_OBSERVER_NAME = "lens";

export type LensObservabilityOptions = NonNullable<AgentOptions["observability"]>;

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

export type { LensClientOptions, LensObserverOptions };
