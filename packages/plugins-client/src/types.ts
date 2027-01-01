import type { AnyTool } from "@anvia/core";

export type PluginManifest = {
  name: string;
  description?: string;
  version?: string;
  entry?: string;
};

export type LoadedPlugin = {
  manifest: PluginManifest;
  dir: string;
  tools: readonly AnyTool[];
};
