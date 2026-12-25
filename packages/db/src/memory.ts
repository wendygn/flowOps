import { DrizzleMemoryStore, drizzleMemorySchema } from "@anvia/memory-drizzle";
import { db } from "./client.js";

export const memoryStore = new DrizzleMemoryStore({
  db,
  schema: drizzleMemorySchema,
});
