import { desc, eq, inArray, sql } from "drizzle-orm";
import type { Conn } from "@/db/client";
import { orders, products, variants, type OrderRow } from "@/db/schema";
import type { DeliveryArea, Order, OrderStatus, PayMethod } from "./types";

export const toOrder = (r: OrderRow): Order => ({
  id: r.id, orderNo: r.orderNo, name: r.name, phone: r.phone, email: r.email, area: r.area as DeliveryArea, district: r.district, address: r.address,
  note: r.note, items: r.items ?? [], delivery: r.delivery, total: r.total, pay: r.pay as PayMethod, trx: r.trx,
  status: r.status as OrderStatus, created_at: r.createdAt,
});

/** Newest first. */
export async function listOrders(db: Conn, limit?: number): Promise<Order[]> {
  const q = db.select().from(orders).orderBy(desc(orders.id));
  return (await (limit ? q.limit(limit) : q)).map(toOrder);
}

/** One order, or null. */
export async function getOrder(db: Conn, id: number): Promise<Order | null> {
  const [r] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return r ? toOrder(r) : null;
}

/** Statement that adds `delta` to the stock of a product, or of its option when `variantId` is set. */
export const adjustStock = (db: Conn, item: { id: number; variantId: number }, delta: number) =>
  item.variantId
    ? db.update(variants).set({ qty: sql`${variants.qty} + ${delta}` }).where(eq(variants.id, item.variantId))
    : db.update(products).set({ qty: sql`${products.qty} + ${delta}` }).where(eq(products.id, item.id));

/**
 * Current stock of each item (a product, or one of its options), in the same order; null if it no longer exists.
 * Two queries for any number of items (not one per item).
 */
export async function stocksOf(db: Conn, items: { id: number; variantId: number }[]): Promise<(number | null)[]> {
  const pids = [...new Set(items.filter((i) => !i.variantId).map((i) => i.id))];
  const vids = [...new Set(items.filter((i) => i.variantId).map((i) => i.variantId))];
  const p = new Map((pids.length ? await db.select({ id: products.id, qty: products.qty }).from(products).where(inArray(products.id, pids)) : []).map((r) => [r.id, r.qty]));
  const v = new Map((vids.length ? await db.select({ id: variants.id, qty: variants.qty }).from(variants).where(inArray(variants.id, vids)) : []).map((r) => [r.id, r.qty]));
  return items.map((i) => (i.variantId ? v.get(i.variantId) : p.get(i.id)) ?? null);
}
