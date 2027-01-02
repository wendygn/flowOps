export type BklOption = {
  id: number;
  code: string;
  name: string;
  phone: string | null;
};

export type Urgency = "normal" | "urgent";
export type Unit = "PCS" | "DUS";

export type CreateOrderItemInput = {
  itemName: string;
  brand: string | null;
  motorName: string | null;
  quantity: number;
  unit: Unit;
  urgency: Urgency;
  neededAt: string | null;
  notes: string | null;
};

export type CreateOrderInput = {
  bklId: number;
  neededAt: string;
  items: CreateOrderItemInput[];
};

export type CreateOrderResult = {
  id: number;
  orderNumber: string;
};
