import type { z } from "zod";
import type {
  createBklSchema,
  createOrderSchema,
  orderItemInputSchema,
  searchQuerySchema,
} from "./schema.js";

export type SearchQuery = z.infer<typeof searchQuerySchema>;
export type CreateBklInput = z.infer<typeof createBklSchema>;
export type OrderItemInput = z.infer<typeof orderItemInputSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export type BklOption = {
  id: number;
  code: string;
  name: string;
  phone: string | null;
};

export type CreateOrderResult = {
  id: number;
  orderNumber: string;
};
