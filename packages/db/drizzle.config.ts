import { defineConfig } from "drizzle-kit";
import { defaultDatabaseUrl } from "./src/client.js";

export default defineConfig({
  schema: ["./src/schema.ts", "./src/anvia-memory.ts"],
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? defaultDatabaseUrl,
  },
});
