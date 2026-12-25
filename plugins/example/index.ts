import { createTool } from "@anvia/core";
import { z } from "zod";

export const tools = [
  createTool({
    name: "echo",
    description: "Echo back the provided text.",
    inputSchema: z.object({ text: z.string() }),
    handler: ({ text }) => ({ text }),
  }),
];
