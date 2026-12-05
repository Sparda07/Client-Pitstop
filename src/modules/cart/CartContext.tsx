"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { PublicProduct } from "@/modules/products/types";
import { DEFAULT_SETTINGS, type Settings } from "@/modules/settings/types";
import { CART_STORAGE_KEY, cartKey, findLine, reconcileCart, type CartLine, type CartMap } from "./lines";

export type CartView = "cart" | "checkout" | "done";

/** What the "Order placed" screen shows. */
export interface PlacedOrder {
  orderNo: string;
  delivery: number;
  total: number;
  name: string;
  phone: string;
  email: string;
  district: string;
  address: string;
  pay: string;
  trx: string;
  lines: { name: string; price: number; qty: number }[];
}

export type LineWithQty = CartLine & { q: number };

interface CartState {
  products: PublicProduct[];
  add: (productId: number, variantId?: number) => void;
  change: (key: string, delta: number) => void;
  remove: (key: string) => void;
  lines: LineWithQty[];
  subtotal: number;
  count: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  openCart: (view?: CartView) => void;
  view: CartView;
  setView: (view: CartView) => void;
  goCheckout: () => void;
  cfg: Settings;
  last: PlacedOrder | null;
  setLast: (order: PlacedOrder) => void;
  setCart: (cart: CartMap) => void;
  refresh: () => void;
  toast: string;
  bump: boolean;
}

const Ctx = createContext<CartState | null>(null);

export function useCart(): CartState {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside <CartProvider>");
  return c;
}

/** Holds the cart (saved in the browser), the live product list and the drawer state. */
export function CartProvider({ initialProducts, children }: { initialProducts: PublicProduct[]; children: ReactNode }) {
  const [products, setProducts] = useState(initialProducts);
  const [cart, setCart] = useState<CartMap>({});
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<CartView>("cart");
  const [cfg, setCfg] = useState<Settings>(DEFAULT_SETTINGS);
  const [last, setLast] = useState<PlacedOrder | null>(null);
  const [toast, setToast] = useState("");
  const [bump, setBump] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const refresh = () =>
    fetch("/api/products", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setProducts(d))
      .catch(() => {});

  // Load the saved cart once, then keep it saved.
  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? "null") || {});
    } catch {}
    setReady(true);
    refresh();
  }, []);
  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
      } catch {}
    }
  }, [cart, ready]);
  // Drop items that vanished or sold out, and cap quantities at stock.
  useEffect(() => {
    if (!ready || !products.some((p) => p.id)) return;
    setCart((c) => reconcileCart(c, products));
  }, [products, ready]);
  useEffect(() => {
    document.body.classList.toggle("overflow-hidden", open);
  }, [open]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, []);

  const lines = useMemo(
    () =>
      Object.entries(cart)
        .map(([key, q]) => {
          const l = findLine(products, key);
          return l ? { ...l, q } : null;
        })
        .filter((l): l is LineWithQty => l !== null),
    [cart, products],
  );
  const subtotal = lines.reduce((s, l) => s + (l.price as number) * l.q, 0);
  const count = lines.reduce((s, l) => s + l.q, 0);

  const say = (t: string) => {
    setToast(t);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 2200);
  };
  const add = (id: number, vid = 0) => {
    const key = cartKey(id, vid);
    const l = findLine(products, key);
    if (!l) return say("Please choose an option");
    const n = (cart[key] || 0) + 1;
    if (n > l.max) return say(l.max > 0 ? `Only ${l.max} available` : "Out of stock");
    setCart({ ...cart, [key]: n });
    say(l.name + " added to cart");
    setBump(true);
    setTimeout(() => setBump(false), 400);
  };
  const change = (key: string, d: number) => {
    const l = findLine(products, key);
    if (!l) return;
    const n = Math.max(0, Math.min(l.max, (cart[key] || 0) + d));
    const c = { ...cart, [key]: n };
    if (!n) delete c[key];
    setCart(c);
  };
  const remove = (key: string) => {
    const c = { ...cart };
    delete c[key];
    setCart(c);
  };
  const openCart = (v: CartView = "cart") => {
    setView(v);
    setOpen(true);
  };
  const goCheckout = () => {
    setView("checkout");
    fetch("/api/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((s) => setCfg({ ...DEFAULT_SETTINGS, ...s }))
      .catch(() => {});
  };

  const value: CartState = {
    products, add, change, remove, lines, subtotal, count, open, setOpen, openCart, view, setView, goCheckout, cfg, last, setLast, setCart, refresh, toast, bump,
  };
  return (
    <Ctx.Provider value={value}>
      {children}
      {toast ? (
        <div className="fixed bottom-[5.5rem] left-1/2 z-[90] max-w-[90vw] [transform:translate(-50%,0)] bg-brand px-[1.1rem] py-2 text-center font-medium text-black opacity-100 pointer-events-none [transition:all_.2s]">
          {toast}
        </div>
      ) : null}
    </Ctx.Provider>
  );
}
