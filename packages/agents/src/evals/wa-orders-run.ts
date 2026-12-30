import { getLensClient, lensEvalReporter, lensObservability } from "@flowops/observability";
import { resolveModel } from "../core.js";
import { createWaOrderAgent } from "../orders/extract.js";
import { agentEvalTarget, runEvalCli } from "./index.js";
import { createWaOrderEvalMetrics, waOrderEvalCases } from "./wa-orders.js";

const lens = getLensClient();

const agent = createWaOrderAgent({
  provider: "opencode",
  model: process.env.EVAL_MODEL,
  temperature: 0,
  observability: lensObservability({ captureMode: "full" }),
});

const judgeModel = resolveModel({ provider: "opencode", model: process.env.EVAL_MODEL });

try {
  await runEvalCli({
    name: "wa-order-extraction",
    run: { datasetName: "wa-order-chats", datasetVersion: "v3" },
    argv: true,
    cases: waOrderEvalCases,
    target: agentEvalTarget(agent),
    metrics: createWaOrderEvalMetrics({ judgeModel }),
    reporters: [
      lensEvalReporter({
        includePayloads: true,
        includeMetadata: true,
        onMissingTrace: "throw",
      }),
    ],
    reporterErrorPolicy: "throw",
    exitCode: true,
  });
} finally {
  await lens.flush();
  await lens.close();
}
