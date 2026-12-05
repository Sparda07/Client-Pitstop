import type { Order } from "@/modules/orders/types";
import type { Intent } from "./intents";
import type { SectionKey } from "./sections";

export interface SearchHit {
  kind: "order" | "product" | "customer" | "bike";
  label: string;
  sub: string;
  intent: Intent;
  section: SectionKey;
}

interface SearchData {
  orders: Order[];
  products: { id: number; name: string; category: string }[];
  bikes: { id: number; title: string; brand: string }[];
}

/** Search box results across orders, customers, products and bikes (already loaded data). Max 8. */
export function searchAll(query: string, d: SearchData): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const has = (...xs: string[]) => xs.some((x) => x.toLowerCase().includes(q));
  const hits: SearchHit[] = [];

  for (const o of d.orders)
    if (has(o.orderNo)) hits.push({ kind: "order", label: o.orderNo, sub: `${o.name} · ${o.status}`, section: "orders", intent: { type: "findOrder", term: o.orderNo } });

  const seen = new Set<string>();
  for (const o of d.orders) {
    if (seen.has(o.phone) || !has(o.name, o.phone, o.email)) continue;
    seen.add(o.phone);
    hits.push({ kind: "customer", label: o.name, sub: o.phone, section: "customers", intent: { type: "openCustomer", phone: o.phone } });
  }
  for (const p of d.products)
    if (has(p.name, p.category)) hits.push({ kind: "product", label: p.name, sub: p.category || "Product", section: "products", intent: { type: "editProduct", id: p.id } });
  for (const b of d.bikes)
    if (has(b.title, b.brand)) hits.push({ kind: "bike", label: b.title, sub: "Used bike", section: "bikes", intent: { type: "editBike", id: b.id } });

  return hits.slice(0, 8);
}
