import { asc, count, desc, eq, gte, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orders, products, purchases, suppliers, variants } from "@/db/schema";
import { rangeBounds } from "@/lib/dates";
import { computeOverview } from "./compute";
import type { Overview } from "./types";

/** Profit report for a range: today, 7d, 30d, month, year or all. */
export async function buildOverview(range: string): Promise<Overview> {
  const { fromUtc, fromDate } = rangeBounds(range);
  const db = await getDb();
  // One after another: parallel queries on one connection hang the Supabase pooler.
  const orderRows = await db.select().from(orders).where(fromUtc ? gte(orders.createdAt, fromUtc) : undefined).orderBy(asc(orders.id));
  const productRows = await db.select({ id: products.id, cost: products.cost, qty: products.qty }).from(products);
  const variantRows = await db.select({ id: variants.id, productId: variants.productId, cost: variants.cost, qty: variants.qty }).from(variants);
  const purchaseRows = await db
    .select({
      id: purchases.supplierId,
      name: sql<string>`coalesce(${suppliers.name}, '(deleted)')`,
      purchases: count(),
      total: sql<number>`sum(${purchases.total})`.mapWith(Number),
      paid: sql<number>`sum(${purchases.paid})`.mapWith(Number),
    })
    .from(purchases)
    .leftJoin(suppliers, eq(suppliers.id, purchases.supplierId))
    .where(fromDate ? gte(purchases.date, fromDate) : undefined)
    .groupBy(purchases.supplierId, suppliers.name)
    .orderBy(desc(sql`sum(${purchases.total})`));
  return computeOverview({
    range,
    orders: orderRows.map((o) => ({ status: o.status, items: o.items ?? [], created_at: o.createdAt, delivery: o.delivery })),
    products: productRows,
    variants: variantRows,
    purchases: purchaseRows,
  });
}
