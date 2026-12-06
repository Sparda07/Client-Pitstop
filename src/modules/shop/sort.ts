import type { PublicProduct } from "@/modules/products/types";

export type SortKey = "featured" | "price-asc" | "price-desc" | "name";

export const SORTS: [SortKey, string][] = [
  ["featured", "Featured"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["name", "Name A–Z"],
];

const num = (v: unknown): number | null => (typeof v === "number" && v > 0 ? v : null);

/** Lowest buyable price: the cheapest option for products with options; null for "On request" and the like. */
export function priceOf(p: PublicProduct): number | null {
  const prices = (p.variants?.length ? p.variants.map((v) => num(v.price)) : [num(p.price)]).filter((x): x is number => x !== null);
  return prices.length ? Math.min(...prices) : null;
}

/** A sorted copy. Products without a price always go last when sorting by price. */
export function sortProducts(list: PublicProduct[], key: SortKey): PublicProduct[] {
  const out = [...list];
  if (key === "featured") return out.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  if (key === "name") return out.sort((a, b) => a.name.localeCompare(b.name));
  const dir = key === "price-asc" ? 1 : -1;
  return out.sort((a, b) => {
    const pa = priceOf(a), pb = priceOf(b);
    if (pa === null || pb === null) return pa === pb ? 0 : pa === null ? 1 : -1;
    return (pa - pb) * dir;
  });
}
