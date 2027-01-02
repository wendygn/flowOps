import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { auth, frontendUrl } from "./auth.js";
import { ordersRouter } from "./modules/orders/router.js";

const app = new Hono();

app.use(
  "/api/auth/*",
  cors({
    origin: frontendUrl,
    credentials: true,
  }),
);

app.on(["POST", "GET"], "/api/auth/*", (c) => auth.handler(c.req.raw));

app.route("/api/orders", ordersRouter);

app.get("/", (c) => c.json({ message: "flowOps API" }));

const echoSchema = z.object({ message: z.string() });

app.post("/echo", zValidator("json", echoSchema), (c) => {
  const { message } = c.req.valid("json");
  return c.json({ message });
});

const port = Number(process.env.PORT ?? 3000);

serve({ fetch: app.fetch, port }, () => {
  console.log(`API listening on http://localhost:${port}`);
});
