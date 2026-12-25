import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { AnyTool } from "@anvia/core";
import { z } from "zod";

const manifestSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  version: z.string().optional(),
  entry: z.string().optional(),
});

export type PluginManifest = z.infer<typeof manifestSchema>;

export type LoadedPlugin = {
  manifest: PluginManifest;
  dir: string;
  tools: readonly AnyTool[];
};

export async function loadPlugin(dir: string): Promise<LoadedPlugin> {
  const manifestPath = path.join(dir, "manifest.json");
  const manifest = manifestSchema.parse(JSON.parse(await readFile(manifestPath, "utf8")));

  const entryPath = path.resolve(dir, manifest.entry ?? "index.ts");
  const mod: unknown = await import(pathToFileURL(entryPath).href);

  if (!mod || typeof mod !== "object" || !("tools" in mod) || !Array.isArray(mod.tools)) {
    throw new Error(`Plugin "${manifest.name}" entry must export a "tools" array`);
  }

  return { manifest, dir, tools: mod.tools as readonly AnyTool[] };
}

export async function loadPlugins(pluginsDir: string): Promise<LoadedPlugin[]> {
  let entries;
  try {
    entries = await readdir(pluginsDir, { withFileTypes: true });
  } catch (error) {
    // A missing plugins directory means no plugins have been added yet.
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }

  const plugins: LoadedPlugin[] = [];
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
    plugins.push(await loadPlugin(path.join(pluginsDir, entry.name)));
  }
  return plugins;
}
