import path from "node:path";
import { fileURLToPath } from "node:url";
import { createAgent } from "../core.js";
import { loadPromptFile } from "../utils/prompt.js";
import { agentEvalTarget, runEvalCli } from "./index.js";
import { smokeEvalCases, smokeEvalMetrics } from "./smoke.js";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");

const instructions = loadPromptFile("prompts/agent.md", repoRoot);

const agent = createAgent({
  agentId: "eval-smoke",
  instructions,
  provider: "openrouter",
  model: process.env.EVAL_MODEL,
});

await runEvalCli({
  name: "agent-smoke",
  argv: true,
  cases: smokeEvalCases,
  target: agentEvalTarget(agent),
  metrics: smokeEvalMetrics,
  exitCode: true,
});
