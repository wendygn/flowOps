import { randomUUID } from "node:crypto";
import { and, asc, eq, ilike, or } from "drizzle-orm";
import { bkls, db, orderItems, orders } from "@flowops/db";
import type {
  BklOption,
  CreateBklInput,
  CreateOrderInput,
  CreateOrderResult,
  SearchQuery,
} from "./types.js";

export class OrderInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderInputError";
  }
}

function likePattern(term: string): string {
  const escaped = term.replaceAll("\\", "\\\\").replaceAll("%", "\\%").replaceAll("_", "\\_");
  return `%${escaped}%`;
}

function normalizeOptional(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  return value;
}

export async function searchBkls(query: SearchQuery): Promise<BklOption[]> {
  const term = query.q?.trim();
  const active = eq(bkls.isActive, true);
  const where = term
    ? and(active, or(ilike(bkls.code, likePattern(term)), ilike(bkls.name, likePattern(term))))
    : active;

  return db
    .select({
      id: bkls.id,
      code: bkls.code,
      name: bkls.name,
      phone: bkls.phone,
    })
    .from(bkls)
    .where(where)
    .orderBy(asc(bkls.code))
    .limit(20);
}

export async function createBkl(input: CreateBklInput): Promise<BklOption> {
  const requestedCode = normalizeOptional(input.code)?.toUpperCase() ?? null;

  if (requestedCode) {
    const [existing] = await db
      .select({ id: bkls.id })
      .from(bkls)
      .where(eq(bkls.code, requestedCode))
      .limit(1);

    if (existing) {
      throw new OrderInputError("Kode BKL sudah dipakai.");
    }
  }

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(bkls)
      .values({
        code: requestedCode ?? `PENDING-${randomUUID()}`,
        name: input.name,
      })
      .returning({ id: bkls.id, code: bkls.code, name: bkls.name, phone: bkls.phone });

    if (requestedCode) {
      return created;
    }

    const base = `B-${String(created.id).padStart(3, "0")}`;
    let candidate = base;
    let suffix = 1;

    while (true) {
      const [existing] = await tx
        .select({ id: bkls.id })
        .from(bkls)
        .where(eq(bkls.code, candidate))
        .limit(1);

      if (!existing) {
        break;
      }

      candidate = `${base}-${suffix}`;
      suffix += 1;
    }

    await tx
      .update(bkls)
      .set({ code: candidate, updatedAt: new Date() })
      .where(eq(bkls.id, created.id));

    return { ...created, code: candidate };
  });
}

export async function createOrder(
  input: CreateOrderInput,
  userId: string,
): Promise<CreateOrderResult> {
  const [bkl] = await db
    .select()
    .from(bkls)
    .where(and(eq(bkls.id, input.bklId), eq(bkls.isActive, true)))
    .limit(1);

  if (!bkl) {
    throw new OrderInputError("BKL tidak ditemukan atau sudah tidak aktif.");
  }

  const preparedItems = input.items.map((item, index) => ({
    productId: null,
    productCodeSnapshot: null,
    productNameSnapshot: item.itemName,
    brand: normalizeOptional(item.brand),
    motorType: normalizeOptional(item.motorName),
    quantity: item.quantity,
    unit: item.unit,
    urgency: item.urgency,
    neededAt: item.neededAt ? new Date(item.neededAt) : null,
    notes: normalizeOptional(item.notes),
    sortOrder: index,
  }));

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(orders)
      .values({
        orderNumber: `PENDING-${randomUUID()}`,
        bklId: bkl.id,
        bklCodeSnapshot: bkl.code,
        bklNameSnapshot: bkl.name,
        neededAt: new Date(input.neededAt),
        createdBy: userId,
      })
      .returning({ id: orders.id });

    const orderNumber = `ORD-${String(created.id).padStart(5, "0")}`;

    await tx.update(orders).set({ orderNumber }).where(eq(orders.id, created.id));
    await tx.insert(orderItems).values(
      preparedItems.map((item) => ({
        ...item,
        orderId: created.id,
      })),
    );

    return { id: created.id, orderNumber };
  });
}
