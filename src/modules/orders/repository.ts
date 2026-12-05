import { desc, eq, sql } from "drizzle-orm";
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

/** Current stock of a product, or of its option. null if it no longer exists. */
export async function stockOf(db: Conn, item: { id: number; variantId: number }): Promise<number | null> {
  const [row] = item.variantId
    ? await db.select({ qty: variants.qty }).from(variants).where(eq(variants.id, item.variantId)).limit(1)
    : await db.select({ qty: products.qty }).from(products).where(eq(products.id, item.id)).limit(1);
  return row?.qty ?? null;
}
