import { clean, normEmail, normPhone, toId } from "@/lib/sanitize";
import type { DeliveryArea, PayMethod } from "./types";

/** One requested cart line: product id, option id (0 = none), quantity. */
export interface OrderLine {
  id: number;
  vid: number;
  q: number;
}

export interface OrderInput {
  name: string;
  /** "" when not a valid Bangladesh mobile number */
  phone: string;
  /** "" when not a valid email address */
  email: string;
  area: DeliveryArea;
  district: string;
  address: string;
  note: string;
  /** "" when not a known method */
  pay: PayMethod | "";
  trx: string;
  lines: OrderLine[];
}

const PAY_METHODS: PayMethod[] = ["cod", "bkash", "nagad"];

/** Checkout form body → clean order input. Prices and stock are NOT taken from here. */
export function parseOrderInput(b: Record<string, unknown>): OrderInput {
  const merged = new Map<string, OrderLine>(); // "productId-variantId" → line
  for (const i of Array.isArray(b.items) ? (b.items as Record<string, unknown>[]).slice(0, 30) : []) {
    const id = toId(i.id), vid = toId(i.variantId), q = Math.floor(Number(i.qty));
    if (!(id > 0 && q > 0 && q < 100)) continue;
    const key = id + "-" + vid;
    merged.set(key, { id, vid, q: (merged.get(key)?.q || 0) + q });
  }
  return {
    name: clean(b.name, 80),
    phone: normPhone(b.phone),
    email: normEmail(b.email),
    area: b.area === "outside" ? "outside" : "dhaka",
    district: clean(b.district, 80),
    address: clean(b.address, 300),
    note: clean(b.note, 300),
    pay: PAY_METHODS.includes(b.pay as PayMethod) ? (b.pay as PayMethod) : "",
    trx: clean(b.trx, 40).toUpperCase(),
    lines: [...merged.values()],
  };
}
