"use client";

import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { btn } from "@/components/site/styles";
import { SITE } from "@/config/site";
import { mailTo, taka, tel } from "@/lib/format";
import { useCart } from "./CartContext";
import { cartBody, cartFooter, cartLink, cartRow, cartSum, cartTotalRow } from "./styles";

const BLANK = { name: "", phone: "", email: "", area: "dhaka", district: "", address: "", note: "", pay: "cod", trx: "", website: "" };
type Fields = typeof BLANK;

const fieldset = "grid gap-2 border border-line px-[.9rem] py-[.7rem]";
const legend = "px-[.4rem] text-[.8rem] text-muted";
const option = "flex cursor-pointer items-center gap-[.6rem] text-[.95rem] [&_input]:w-auto [&_span]:flex-1";

const emailOrder = (lines: { name: string; qty: number }[]) => mailTo("Order from the website", "Hi, I want to order:\n" + lines.map((l) => `${l.name} x${l.qty}`).join("\n"));

class ServerError extends Error {}

/** Checkout form: delivery details, payment method, totals. */
export function Checkout() {
  const { lines, subtotal, cfg, setView, setLast, setCart, refresh } = useCart();
  const [f, setF] = useState<Fields>(BLANK);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<ReactNode>(null);

  const opts: [string, string][] = [];
  if (cfg.cod) opts.push(["cod", "Cash on Delivery"]);
  if (cfg.bkash) opts.push(["bkash", "bKash"]);
  if (cfg.nagad) opts.push(["nagad", "Nagad"]);
  const set = (k: keyof Fields) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  if (!opts.length) {
    return (
      <>
        <div className={cartBody}>
          <p className="mt-12 text-center text-muted">Online ordering is not available right now.</p>
        </div>
        <footer className={cartFooter}>
          <a className={`${btn} w-full text-center`} href={emailOrder(lines.map((l) => ({ name: l.name, qty: l.q })))}>
            Order by email
          </a>
          <a className={cartLink + " text-center"} href={tel(SITE.phone1)}>
            or call {SITE.phone1}
          </a>
        </footer>
      </>
    );
  }

  const pay = opts.some((o) => o[0] === f.pay) ? f.pay : opts[0][0];
  const ship = f.area === "dhaka" ? cfg.deliveryDhaka : cfg.deliveryOutside;
  const total = subtotal + ship;
  const num = pay === "bkash" ? cfg.bkash : cfg.nagad;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr(null);
    const snapshot = lines.map((l) => ({ name: l.name, price: l.price as number, qty: l.q }));
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, pay, items: lines.map((l) => ({ id: l.id, variantId: l.vid, qty: l.q })) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new ServerError(data.error || "Could not place the order");
      setLast({ ...data, ...f, pay, lines: snapshot });
      setCart({});
      setView("done");
      refresh();
    } catch (x) {
      if (x instanceof ServerError) {
        setErr(x.message);
        if (/left|stock|available/.test(x.message)) refresh();
      } else {
        setErr(
          <>
            Could not reach the shop. Please try again, <a href={emailOrder(snapshot)}>order by email</a> or call {SITE.phone1}.
          </>,
        );
      }
      setBusy(false);
    }
  }

  return (
    <>
      <div className={cartBody}>
        <form id="coForm" className="grid gap-[.9rem]" onSubmit={submit}>
          <label>
            Full name
            <input name="name" required autoComplete="name" value={f.name} onChange={set("name")} />
          </label>
          <label>
            Mobile number
            <input name="phone" type="tel" inputMode="tel" placeholder="01XXXXXXXXX" required autoComplete="tel" value={f.phone} onChange={set("phone")} />
          </label>
          <label>
            Email
            <input name="email" type="email" inputMode="email" placeholder="We send your order confirmation here" required autoComplete="email" value={f.email} onChange={set("email")} />
          </label>
          <fieldset className={fieldset}>
            <legend className={legend}>Delivery area</legend>
            <label className={option}>
              <input type="radio" name="area" value="dhaka" checked={f.area === "dhaka"} onChange={set("area")} />
              <span>Inside Dhaka</span>
              <b>{taka(cfg.deliveryDhaka)}</b>
            </label>
            <label className={option}>
              <input type="radio" name="area" value="outside" checked={f.area === "outside"} onChange={set("area")} />
              <span>Outside Dhaka</span>
              <b>{taka(cfg.deliveryOutside)}</b>
            </label>
          </fieldset>
          <label>
            Area / District
            <input name="district" required placeholder="e.g. Mirpur, Dhaka or Chattogram" value={f.district} onChange={set("district")} />
          </label>
          <label>
            Full address
            <textarea name="address" rows={3} required placeholder="House, road, landmark" value={f.address} onChange={set("address")} />
          </label>
          <label>
            Note (optional)
            <input name="note" value={f.note} onChange={set("note")} />
          </label>
          <fieldset className={fieldset}>
            <legend className={legend}>Payment</legend>
            {opts.map((o) => (
              <label className={option} key={o[0]}>
                <input type="radio" name="pay" value={o[0]} checked={pay === o[0]} onChange={set("pay")} />
                <span>{o[1]}</span>
              </label>
            ))}
          </fieldset>
          <div className="border-l-2 border-brand bg-panel px-[.9rem] py-[.7rem] text-[.85rem] text-soft">
            {pay === "cod" ? (
              <>
                Pay <b>{taka(total)}</b> in cash when your order arrives.
              </>
            ) : (
              <>
                Send <b>{taka(total)}</b> to {pay === "bkash" ? "bKash" : "Nagad"} number <b>{num}</b> (Send Money), then enter the Transaction ID below. We
                confirm your order after checking the payment.
              </>
            )}
          </div>
          {pay !== "cod" && (
            <label>
              Transaction ID (TrxID)
              <input name="trx" required autoComplete="off" placeholder="e.g. 9A7B6C5D4E" value={f.trx} onChange={set("trx")} />
            </label>
          )}
          <input
            name="website"
            className="absolute -left-[9999px] h-px w-px opacity-0"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={f.website}
            onChange={set("website")}
          />
          <div className={cartSum}>
            <div className={cartRow}>
              <span>Subtotal</span>
              <span>{taka(subtotal)}</span>
            </div>
            <div className={cartRow}>
              <span>Delivery</span>
              <span>{taka(ship)}</span>
            </div>
            <div className={cartTotalRow}>
              <span>Total</span>
              <b>{taka(total)}</b>
            </div>
          </div>
          <p className="min-h-[1.2em] text-[.9rem] text-[#ff6b6b] [&_a]:underline" role="alert">
            {err}
          </p>
        </form>
      </div>
      <footer className={cartFooter}>
        <button className={`${btn} w-full text-center`} type="submit" form="coForm" disabled={busy}>
          {busy ? "Placing order…" : "Place order"}
        </button>
        <button className={cartLink} onClick={() => setView("cart")}>
          ← Back to cart
        </button>
      </footer>
    </>
  );
}
