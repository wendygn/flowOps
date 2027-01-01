import type { AgentOptions } from "@anvia/core";

export type LensObservabilityOptions = NonNullable<AgentOptions["observability"]>;

export type {
  LensClientOptions,
  LensEvalReporter,
  LensEvalReporterOptions,
  LensObserverOptions,
} from "@anvia/lens";
