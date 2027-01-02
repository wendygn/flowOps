import type { Context } from "hono";
import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { auth } from "../../auth.js";
import { createBklSchema, createOrderSchema, searchQuerySchema } from "./schema.js";
import { createBkl, createOrder, OrderInputError, searchBkls } from "./service.js";

export const ordersRouter = new Hono();

async function currentUserId(c: Context): Promise<string | null> {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  return session?.user.id ?? null;
}

ordersRouter.get("/bkls", zValidator("query", searchQuerySchema), async (c) => {
  const userId = await currentUserId(c);

  if (!userId) {
    return c.json({ error: "Silakan masuk terlebih dahulu." }, 401);
  }

  const bkls = await searchBkls(c.req.valid("query"));
  return c.json({ bkls });
});

ordersRouter.post("/bkls", zValidator("json", createBklSchema), async (c) => {
  const userId = await currentUserId(c);

  if (!userId) {
    return c.json({ error: "Silakan masuk terlebih dahulu." }, 401);
  }

  try {
    const bkl = await createBkl(c.req.valid("json"));
    return c.json({ bkl }, 201);
  } catch (error) {
    if (error instanceof OrderInputError) {
      return c.json({ error: error.message }, 400);
    }

    throw error;
  }
});

ordersRouter.post("/", zValidator("json", createOrderSchema), async (c) => {
  const userId = await currentUserId(c);

  if (!userId) {
    return c.json({ error: "Silakan masuk terlebih dahulu." }, 401);
  }

  try {
    const order = await createOrder(c.req.valid("json"), userId);
    return c.json(order, 201);
  } catch (error) {
    if (error instanceof OrderInputError) {
      return c.json({ error: error.message }, 400);
    }

    throw error;
  }
});
