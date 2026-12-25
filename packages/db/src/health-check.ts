import { db } from "./client.js";
import { healthChecks } from "./schema.js";

const [row] = await db.insert(healthChecks).values({}).returning();
console.log("Inserted health check:", row);
await db.$client.end();
