import type { PublicProduct, PublicVariant } from "@/modules/products/types";

/** Cart contents: "productId-variantId" → quantity (variant 0 = product without options). */
export type CartMap = Record<string, number>;

/** The browser keeps the cart here (same key as the old site, so saved carts keep working). */
export const CART_STORAGE_KEY = "pitstop-cart";

export interface CartLine {
  key: string;
  p: PublicProduct;
  v: PublicVariant | null;
  id: number;
  vid: number;
  /** "Helmet (Red · L)" */
  name: string;
  price: number | string;
  /** stock available */
  max: number;
  img: string;
}

export const cartKey = (productId: number, variantId = 0) => productId + "-" + variantId;

/** Looks up a cart key in the product list. null if the product or option is gone. */
export function findLine(products: PublicProduct[], key: string): CartLine | null {
  const [pid, vid] = key.split("-").map(Number);
  const p = products.find((x) => x.id === pid);
  if (!p || p.id == null) return null;
  const v = p.variants?.length ? (p.variants.find((x) => x.id === vid) ?? null) : null;
  if (p.variants?.length && !v) return null;
  return {
    key, p, v, id: p.id, vid: v ? v.id : 0,
    name: p.name + (v ? " (" + v.label + ")" : ""),
    price: v ? v.price : p.price,
    max: v ? v.qty : p.qty,
    img: (v && v.img) || p.img,
  };
}

/** Drops lines that vanished, sold out or have no price, and caps quantities at stock. Returns the same object when nothing changed. */
export function reconcileCart(cart: CartMap, products: PublicProduct[]): CartMap {
  let changed = false;
  const next: CartMap = {};
  for (const [key, q] of Object.entries(cart)) {
    const l = findLine(products, key);
    if (!l || l.max <= 0 || typeof l.price !== "number") {
      changed = true;
      continue;
    }
    const capped = Math.min(q, l.max);
    if (capped !== q) changed = true;
    next[key] = capped;
  }
  return changed ? next : cart;
}
