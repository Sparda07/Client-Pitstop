import { and, asc, desc, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { bookings, orders, products, purchases, usedBikes, variants } from "@/db/schema";
import { addDays, daysBetween } from "@/lib/calendar";
import { dhakaDayStartUtc, todayDhaka } from "@/lib/dates";
import { toBooking } from "@/modules/bookings/repository";
import { toOrder } from "@/modules/orders/repository";
import { variantLabel } from "@/modules/products/helpers";
import { computeDashboard } from "./compute";
import type { Dashboard } from "./types";

/** Dashboard for the days `from`…`to` (Dhaka dates, inclusive). */
export async function buildDashboard(from: string, to: string): Promise<Dashboard> {
  const db = await getDb();
  const prevFrom = addDays(from, -(daysBetween(from, to) + 1));
  // One after another: parallel queries on one connection hang the Supabase pooler.
  const orderRows = await db
    .select()
    .from(orders)
    .where(and(gte(orders.createdAt, dhakaDayStartUtc(prevFrom)), lt(orders.createdAt, dhakaDayStartUtc(addDays(to, 1)))))
    .orderBy(asc(orders.id));
  const pendingRows = await db.select().from(orders).where(eq(orders.status, "pending")).orderBy(asc(orders.id)).limit(8);
  const recentRows = await db.select().from(orders).orderBy(desc(orders.id)).limit(6);
  const productRows = await db.select({ id: products.id, name: products.name, cost: products.cost, qty: products.qty }).from(products);
  const variantRows = await db.select().from(variants);
  const [money] = await db
    .select({ total: sql<number>`coalesce(sum(${purchases.total}), 0)`.mapWith(Number), paid: sql<number>`coalesce(sum(${purchases.paid}), 0)`.mapWith(Number) })
    .from(purchases);
  const bookingRows = await db.select().from(bookings).where(inArray(bookings.status, ["new", "confirmed"])).orderBy(desc(bookings.id)).limit(200);
  const bikeRows = await db.select({ status: usedBikes.status }).from(usedBikes);

  return computeDashboard({
    from, to, today: todayDhaka(),
    orders: orderRows.map(toOrder),
    pending: pendingRows.map(toOrder),
    recent: recentRows.map(toOrder),
    products: productRows,
    variants: variantRows.map((v) => ({ id: v.id, productId: v.productId, label: variantLabel(v), cost: v.cost, qty: v.qty })),
    purchases: money ?? { total: 0, paid: 0 },
    bookings: bookingRows.map(toBooking),
    bikes: bikeRows,
  });
}
