"use client";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { wa } from "@/lib/site";

const taka = (n) => "৳" + Number(n).toLocaleString("en-IN");
const KEY = "pitstop-cart";
const DEFAULTS = { deliveryDhaka: 60, deliveryOutside: 120, cod: true, bkash: "", nagad: "" };
const BLANK = { name: "", phone: "", area: "dhaka", district: "", address: "", note: "", pay: "cod", trx: "", website: "" };
const Ctx = createContext(null);
// cart keys look like "12-5" = product 12, variant 5 (variant 0 = product has no variants)
const find = (products, key) => {
  const [pid, vid] = key.split("-").map(Number);
  const p = products.find((x) => x.id === pid);
  if (!p) return null;
  const v = p.variants?.length ? p.variants.find((x) => x.id === vid) : null;
  if (p.variants?.length && !v) return null;
  return { key, p, v, id: p.id, vid: v ? v.id : 0, name: p.name + (v ? " (" + v.label + ")" : ""), price: v ? v.price : p.price, max: v ? v.qty : p.qty, img: (v && v.img) || p.img };
};
export const useCart = () => useContext(Ctx);

export function CartProvider({ initialProducts, children }) {
  const [products, setProducts] = useState(initialProducts);
  const [cart, setCart] = useState({}); // { productId: qty }
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState("cart"); // cart | checkout | done
  const [cfg, setCfg] = useState(DEFAULTS);
  const [last, setLast] = useState(null);
  const [toast, setToast] = useState("");
  const [bump, setBump] = useState(false);
  const timer = useRef();

  const refresh = () => fetch("/api/products", { cache: "no-store" }).then((r) => r.json()).then((d) => Array.isArray(d) && setProducts(d)).catch(() => {});

  useEffect(() => { try { setCart(JSON.parse(localStorage.getItem(KEY)) || {}); } catch {} setReady(true); refresh(); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} }, [cart, ready]);
  // drop items that vanished or sold out, and cap quantities at stock
  useEffect(() => {
    if (!ready || !products.some((p) => p.id)) return;
    setCart((c) => {
      let changed = false; const n = {};
      for (const [key, q] of Object.entries(c)) {
        const l = find(products, key);
        if (!l || l.max <= 0 || typeof l.price !== "number") { changed = true; continue; }
        const m = Math.min(q, l.max); if (m !== q) changed = true; n[key] = m;
      }
      return changed ? n : c;
    });
  }, [products, ready]);
  useEffect(() => { document.body.classList.toggle("cart-lock", open); }, [open]);
  useEffect(() => { const k = (e) => e.key === "Escape" && setOpen(false); document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, []);

  const lines = useMemo(() => Object.entries(cart).map(([key, q]) => ({ ...find(products, key), q })).filter((l) => l.p), [cart, products]);
  const subtotal = lines.reduce((s, l) => s + l.price * l.q, 0);
  const count = lines.reduce((s, l) => s + l.q, 0);

  const say = (t) => { setToast(t); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(""), 2200); };
  const add = (id, vid = 0) => {
    const key = id + "-" + vid, l = find(products, key); if (!l) return say("Please choose an option");
    const n = (cart[key] || 0) + 1;
    if (n > l.max) return say(l.max > 0 ? `Only ${l.max} available` : "Out of stock");
    setCart({ ...cart, [key]: n }); say(l.name + " added to cart");
    setBump(true); setTimeout(() => setBump(false), 400);
  };
  const change = (key, d) => {
    const l = find(products, key); if (!l) return;
    const n = Math.max(0, Math.min(l.max, (cart[key] || 0) + d));
    const c = { ...cart, [key]: n }; if (!n) delete c[key]; setCart(c);
  };
  const remove = (key) => { const c = { ...cart }; delete c[key]; setCart(c); };
  const openCart = (v = "cart") => { setView(v); setOpen(true); };
  const goCheckout = () => {
    setView("checkout");
    fetch("/api/settings", { cache: "no-store" }).then((r) => r.json()).then((s) => setCfg({ ...DEFAULTS, ...s })).catch(() => {});
  };

  const value = { products, add, change, remove, lines, subtotal, count, open, setOpen, openCart, view, setView, goCheckout, cfg, last, setLast, setCart, refresh, toast, bump };
  return <Ctx.Provider value={value}>{children}{toast ? <div className="cart-toast on">{toast}</div> : null}</Ctx.Provider>;
}

function Checkout() {
  const { lines, subtotal, cfg, setView, setLast, setCart, refresh } = useCart();
  const [f, setF] = useState(BLANK);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const opts = [];
  if (cfg.cod) opts.push(["cod", "Cash on Delivery"]);
  if (cfg.bkash) opts.push(["bkash", "bKash"]);
  if (cfg.nagad) opts.push(["nagad", "Nagad"]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (!opts.length) {
    const text = "Hi, I want to order:\n" + lines.map((l) => `${l.name} x${l.q}`).join("\n");
    return <><div className="cart-body"><p className="cart-empty">Online ordering is not available right now.</p></div>
      <footer><a className="btn" target="_blank" rel="noopener noreferrer" href={wa(text)}>Order on WhatsApp</a></footer></>;
  }
  const pay = opts.some((o) => o[0] === f.pay) ? f.pay : opts[0][0];
  const ship = f.area === "dhaka" ? cfg.deliveryDhaka : cfg.deliveryOutside, total = subtotal + ship;
  const num = pay === "bkash" ? cfg.bkash : cfg.nagad;

  async function submit(e) {
    e.preventDefault(); if (busy) return;
    setBusy(true); setErr(null);
    const snapshot = lines.map((l) => ({ name: l.name, price: l.price, qty: l.q }));
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, pay, items: lines.map((l) => ({ id: l.id, variantId: l.vid, qty: l.q })) }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw Object.assign(new Error(data.error || "Could not place the order"), { fromServer: true });
      setLast({ ...data, ...f, pay, lines: snapshot }); setCart({}); setView("done"); refresh();
    } catch (x) {
      if (x.fromServer) { setErr(x.message); if (/left|stock|available/.test(x.message)) refresh(); }
      else setErr(<>Could not reach the shop. Please try again, or <a target="_blank" rel="noopener noreferrer" href={wa("Hi, I want to order:\n" + snapshot.map((l) => `${l.name} x${l.qty}`).join("\n"))}>order on WhatsApp</a>.</>);
      setBusy(false);
    }
  }

  return (
    <>
      <div className="cart-body">
        <form id="coForm" className="co" onSubmit={submit}>
          <label>Full name<input name="name" required autoComplete="name" value={f.name} onChange={set("name")} /></label>
          <label>Mobile number<input name="phone" type="tel" inputMode="tel" placeholder="01XXXXXXXXX" required autoComplete="tel" value={f.phone} onChange={set("phone")} /></label>
          <fieldset><legend>Delivery area</legend>
            <label className="opt"><input type="radio" name="area" value="dhaka" checked={f.area === "dhaka"} onChange={set("area")} /><span>Inside Dhaka</span><b>{taka(cfg.deliveryDhaka)}</b></label>
            <label className="opt"><input type="radio" name="area" value="outside" checked={f.area === "outside"} onChange={set("area")} /><span>Outside Dhaka</span><b>{taka(cfg.deliveryOutside)}</b></label>
          </fieldset>
          <label>Area / District<input name="district" required placeholder="e.g. Mirpur, Dhaka or Chattogram" value={f.district} onChange={set("district")} /></label>
          <label>Full address<textarea name="address" rows={3} required placeholder="House, road, landmark" value={f.address} onChange={set("address")} /></label>
          <label>Note (optional)<input name="note" value={f.note} onChange={set("note")} /></label>
          <fieldset><legend>Payment</legend>
            {opts.map((o) => <label className="opt" key={o[0]}><input type="radio" name="pay" value={o[0]} checked={pay === o[0]} onChange={set("pay")} /><span>{o[1]}</span></label>)}
          </fieldset>
          <div className="cart-hint">
            {pay === "cod" ? <>Pay <b>{taka(total)}</b> in cash when your order arrives.</>
              : <>Send <b>{taka(total)}</b> to {pay === "bkash" ? "bKash" : "Nagad"} number <b>{num}</b> (Send Money), then enter the Transaction ID below. We confirm your order after checking the payment.</>}
          </div>
          {pay !== "cod" && <label>Transaction ID (TrxID)<input name="trx" required autoComplete="off" placeholder="e.g. 9A7B6C5D4E" value={f.trx} onChange={set("trx")} /></label>}
          <input name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set("website")} />
          <div className="cart-sum">
            <div className="cart-row"><span>Subtotal</span><span>{taka(subtotal)}</span></div>
            <div className="cart-row"><span>Delivery</span><span>{taka(ship)}</span></div>
            <div className="cart-row tot"><span>Total</span><b>{taka(total)}</b></div>
          </div>
          <p className="cart-err" role="alert">{err}</p>
        </form>
      </div>
      <footer>
        <button className="btn" type="submit" form="coForm" disabled={busy}>{busy ? "Placing order…" : "Place order"}</button>
        <button className="cart-link" onClick={() => setView("cart")}>← Back to cart</button>
      </footer>
    </>
  );
}

function Done() {
  const { last: o, setOpen } = useCart();
  const cod = o.pay === "cod";
  const text = `New order ${o.orderNo}\nName: ${o.name}\nPhone: ${o.phone}\nAddress: ${o.address}, ${o.district}\n` +
    o.lines.map((l) => `- ${l.name} x${l.qty} = ${taka(l.price * l.qty)}`).join("\n") +
    `\nDelivery: ${taka(o.delivery)}\nTotal: ${taka(o.total)}\nPayment: ${cod ? "Cash on Delivery" : o.pay + " TrxID " + String(o.trx).toUpperCase()}`;
  return (
    <>
      <div className="cart-body"><div className="cart-done"><div className="tick">✓</div>
        <h3>Thank you, {(o.name || "").split(" ")[0]}!</h3>
        <p>Your order number is <b>{o.orderNo}</b>.</p>
        <p>{cod ? <>Please keep <b>{taka(o.total)}</b> ready for delivery.</> : <>We will check your {o.pay === "bkash" ? "bKash" : "Nagad"} payment (TrxID {String(o.trx).toUpperCase()}) and confirm.</>}</p>
        <p>We will call <b>{o.phone}</b> to confirm your order.</p>
        <div className="cart-sum">
          {o.lines.map((l, i) => <div className="cart-row" key={i}><span>{l.name} × {l.qty}</span><span>{taka(l.price * l.qty)}</span></div>)}
          <div className="cart-row"><span>Delivery</span><span>{taka(o.delivery)}</span></div>
          <div className="cart-row tot"><span>Total</span><b>{taka(o.total)}</b></div>
        </div></div></div>
      <footer><a className="btn" target="_blank" rel="noopener noreferrer" href={wa(text)}>Send order on WhatsApp</a>
        <button className="cart-link" onClick={() => setOpen(false)}>Continue shopping</button></footer>
    </>
  );
}

export function CartDrawer() {
  const c = useCart();
  const view = c.view === "done" && !c.last ? "cart" : c.view === "checkout" && !c.lines.length ? "cart" : c.view;
  const title = view === "checkout" ? "Checkout" : view === "done" ? "Order placed" : "Your cart";
  return (
    <>
      <button className={"cart-fab" + (c.bump ? " bump" : "")} aria-label="Open cart" onClick={() => c.openCart("cart")}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.4 11h10.2L20 7H6.2" /><circle cx="9" cy="19.5" r="1.4" /><circle cx="17" cy="19.5" r="1.4" /></svg>
        <span id="cartCount" hidden={!c.count}>{c.count}</span>
      </button>
      <div className="cart-scrim" hidden={!c.open} onClick={() => c.setOpen(false)} />
      <aside className={"cart-drawer" + (c.open ? " open" : "")} role="dialog" aria-label="Shopping cart" aria-hidden={!c.open}>
        <header><h2>{title}</h2><button className="cart-x" aria-label="Close" onClick={() => c.setOpen(false)}>✕</button></header>
        {view === "done" ? <Done /> : view === "checkout" ? <Checkout /> : (
          <>
            <div className="cart-body">
              {!c.lines.length ? <p className="cart-empty">Your cart is empty.</p> : c.lines.map((l) => (
                <div className="cart-line" key={l.key}>
                  <div className="cart-img">{l.img ? <img src={l.img} alt="" /> : null}</div>
                  <div className="cart-info"><b>{l.name}</b><span>{taka(l.price)}</span>
                    <div className="cart-step">
                      <button aria-label="Decrease" onClick={() => c.change(l.key, -1)}>−</button><span>{l.q}</span>
                      <button aria-label="Increase" disabled={l.q >= l.max} onClick={() => c.change(l.key, 1)}>+</button>
                    </div></div>
                  <div className="cart-right"><b>{taka(l.price * l.q)}</b><button className="cart-rm" onClick={() => c.remove(l.key)}>Remove</button></div>
                </div>
              ))}
            </div>
            <footer>
              {!c.lines.length ? <button className="btn" onClick={() => c.setOpen(false)}>Continue shopping</button> : (
                <><div className="cart-row"><span>Subtotal</span><b>{taka(c.subtotal)}</b></div>
                  <p className="cart-note">Delivery charge is added at checkout.</p>
                  <button className="btn" onClick={c.goCheckout}>Checkout</button></>
              )}
            </footer>
          </>
        )}
      </aside>
    </>
  );
}
