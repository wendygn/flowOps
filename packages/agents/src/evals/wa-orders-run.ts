import path from "node:path";
import { fileURLToPath } from "node:url";
import { getLensClient, lensEvalReporter, lensObservability } from "@flowops/observability";
import { resolveModel } from "../core.js";
import { createWaOrderAgent } from "../orders/extract.js";
import { agentEvalTarget, runEvalCli } from "./index.js";
import { createWaOrderEvalMetrics, waOrderEvalCases } from "./wa-orders.js";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const lens = getLensClient();

const agent = createWaOrderAgent({
  rootDir: repoRoot,
  provider: "opencode",
  model: process.env.EVAL_MODEL,
  observability: lensObservability({ captureMode: "full" }),
});

const judgeModel = resolveModel({ provider: "opencode", model: process.env.EVAL_MODEL });

try {
  await runEvalCli({
    name: "wa-order-extraction",
    run: { datasetName: "wa-order-chats", datasetVersion: "v1" },
    argv: true,
    cases: waOrderEvalCases,
    target: agentEvalTarget(agent),
    metrics: createWaOrderEvalMetrics({ judgeModel }),
    reporters: [lensEvalReporter({ includePayloads: true, includeMetadata: true })],
    exitCode: true,
  });
} finally {
  await lens.flush();
  await lens.close();
}
