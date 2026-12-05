import type { OrderItem } from "@/modules/orders/types";
import type { PublicProduct } from "@/modules/products/types";

const SOLD = new Set(["confirmed", "shipped", "delivered"]);

/** Product ids ordered by units sold (only orders that went ahead count). */
export function rankBestSellers(orders: { status: string; items: Pick<OrderItem, "id" | "qty">[] }[]): number[] {
  const units = new Map<number, number>();
  for (const o of orders) {
    if (!SOLD.has(o.status)) continue;
    for (const i of o.items) units.set(i.id, (units.get(i.id) ?? 0) + i.qty);
  }
  return [...units.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

const buyable = (p: PublicProduct) => p.id != null && typeof p.price === "number" && p.price > 0 && p.qty > 0;

/**
 * What the home page shows: every featured product, and `limit` best sellers that can be bought now,
 * topped up with the newest buyable products while there are not enough sales yet.
 * `products` must be newest first.
 */
export function pickHomeProducts(products: PublicProduct[], rankedIds: number[], limit = 8) {
  const byId = new Map(products.filter((p) => p.id != null).map((p) => [p.id!, p]));
  const best: PublicProduct[] = [];
  for (const id of rankedIds) {
    const p = byId.get(id);
    if (p && buyable(p)) best.push(p);
  }
  for (const p of products) {
    if (best.length >= limit) break;
    if (buyable(p) && !best.includes(p)) best.push(p);
  }
  return { featured: products.filter((p) => p.featured), bestSellers: best.slice(0, limit) };
}
