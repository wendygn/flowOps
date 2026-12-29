import path from "node:path";
import { fileURLToPath } from "node:url";
import { getLensClient, lensEvalReporter, lensObservability } from "@flowops/observability";
import { createAgent } from "../core.js";
import { loadPromptFile } from "../utils/prompt.js";
import { agentEvalTarget, runEvalCli } from "./index.js";
import { smokeEvalCases, smokeEvalMetrics } from "./smoke.js";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");

const instructions = loadPromptFile("prompts/agent.md", repoRoot);
const lens = getLensClient();

const agent = createAgent({
  agentId: "eval-smoke",
  instructions,
  provider: "opencode",
  model: process.env.EVAL_MODEL,
  observability: lensObservability({ captureMode: "full" }),
});

try {
  await runEvalCli({
    name: "agent-smoke",
    argv: true,
    cases: smokeEvalCases,
    target: agentEvalTarget(agent),
    metrics: smokeEvalMetrics,
    reporters: [lensEvalReporter({ includePayloads: true, includeMetadata: true })],
    exitCode: true,
  });
} finally {
  await lens.flush();
  await lens.close();
}
