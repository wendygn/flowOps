import type { BklOption, CreateOrderInput, CreateOrderResult } from "./types";

const ordersApiBase = "/api/orders";

export class OrdersApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrdersApiError";
  }
}

function readErrorMessage(data: unknown): string | null {
  if (
    typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof data.error === "string"
  ) {
    return data.error;
  }

  return null;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);

  if (init?.body) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;

  try {
    response = await fetch(path, { credentials: "include", ...init, headers });
  } catch {
    throw new OrdersApiError("Tidak dapat terhubung ke server. Coba lagi.");
  }

  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new OrdersApiError(readErrorMessage(data) ?? "Terjadi kesalahan. Coba lagi.");
  }

  return data as T;
}

export async function searchBkls(query: string): Promise<BklOption[]> {
  const params = new URLSearchParams();

  if (query.trim()) {
    params.set("q", query.trim());
  }

  const suffix = params.toString();
  const url = suffix ? `${ordersApiBase}/bkls?${suffix}` : `${ordersApiBase}/bkls`;
  const data = await request<{ bkls: BklOption[] }>(url);
  return data.bkls;
}

export type CreateBklInput = {
  name: string;
  code?: string | null;
};

export async function createBkl(input: CreateBklInput): Promise<BklOption> {
  const data = await request<{ bkl: BklOption }>(`${ordersApiBase}/bkls`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.bkl;
}

export async function createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
  return request<CreateOrderResult>(ordersApiBase, {
    method: "POST",
    body: JSON.stringify(input),
  });
}
