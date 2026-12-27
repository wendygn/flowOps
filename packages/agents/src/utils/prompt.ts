import { readFileSync } from "node:fs";
import path from "node:path";

export function loadPromptFile(promptPath: string, rootDir: string = process.cwd()): string {
  const fullPath = path.resolve(rootDir, promptPath);

  if (path.extname(fullPath) !== ".md") {
    throw new Error(`Prompt file must be markdown (.md): ${fullPath}`);
  }

  return readFileSync(fullPath, "utf8").trim();
}
