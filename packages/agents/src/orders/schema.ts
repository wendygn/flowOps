import { z } from "zod";
import type { WaOrderExtraction, WaOrderItem, WaOrderUnit } from "./types.js";

export const waOrderUnitSchema: z.ZodType<WaOrderUnit> = z.enum(["pcs", "set", "dus"]);

export const waOrderItemSchema: z.ZodType<WaOrderItem> = z.object({
  urutan: z.number().int().positive(),
  namaItem: z.string().min(1),
  merekItem: z.string().min(1).nullable(),
  namaMotor: z.string().min(1).nullable(),
  quantity: z.number().positive(),
  satuan: waOrderUnitSchema,
  urgen: z.boolean(),
});

export const waOrderExtractionSchema: z.ZodType<WaOrderExtraction> = z.object({
  bkl: z.string().min(1),
  items: z.array(waOrderItemSchema),
});
