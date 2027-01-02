import { z } from "zod";

export const searchQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
});

export const createBklSchema = z.object({
  name: z.string().trim().min(1, "Nama BKL wajib diisi.").max(120),
  code: z.string().trim().max(20).nullish(),
});

export const orderItemInputSchema = z.object({
  itemName: z.string().trim().min(1).max(200),
  brand: z.string().trim().max(100).nullish(),
  motorName: z.string().trim().max(80).nullish(),
  quantity: z.number().int().positive().max(1_000_000),
  unit: z.enum(["PCS", "DUS"]),
  urgency: z.enum(["normal", "urgent"]).default("normal"),
  neededAt: z.iso.datetime().nullish(),
  notes: z.string().trim().max(500).nullish(),
});

export const createOrderSchema = z.object({
  bklId: z.number().int().positive(),
  neededAt: z.iso.datetime(),
  items: z.array(orderItemInputSchema).min(1).max(200),
});
