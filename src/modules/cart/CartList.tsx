"use client";

import { btn } from "@/components/site/styles";
import { taka } from "@/lib/format";
import { useCart } from "./CartContext";
import { cartBody, cartEmpty, cartFooter, cartRow } from "./styles";

const stepBtn = "h-7 w-7 cursor-pointer border border-line bg-raised text-ink disabled:cursor-not-allowed disabled:opacity-35";

/** The cart screen: lines with +/− and the checkout button. */
export function CartList() {
  const c = useCart();
  return (
    <>
      <div className={cartBody}>
        {!c.lines.length ? (
          <p className={cartEmpty}>Your cart is empty.</p>
        ) : (
          c.lines.map((l) => (
            <div key={l.key} className="grid grid-cols-[64px_1fr_auto] gap-[.8rem] border-b border-line py-[.9rem]">
              <div className="h-16 w-16 overflow-hidden bg-raised">{l.img ? <img src={l.img} alt="" className="h-full w-full object-cover" /> : null}</div>
              <div className="flex flex-col gap-[.15rem]">
                <b>{l.name}</b>
                <span className="text-[.85rem] text-muted">{taka(l.price)}</span>
                <div className="mt-[.3rem] flex items-center gap-[.6rem]">
                  <button className={stepBtn} aria-label="Decrease" onClick={() => c.change(l.key, -1)}>
                    −
                  </button>
                  <span className="min-w-[1.5ch] text-center text-[.85rem] text-ink">{l.q}</span>
                  <button className={stepBtn} aria-label="Increase" disabled={l.q >= l.max} onClick={() => c.change(l.key, 1)}>
                    +
                  </button>
                </div>
              </div>
              <div className="flex flex-col items-end justify-between">
                <b>{taka((l.price as number) * l.q)}</b>
                <button className="cursor-pointer border-0 bg-transparent text-[.8rem] text-muted underline" onClick={() => c.remove(l.key)}>
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      <footer className={cartFooter}>
        {!c.lines.length ? (
          <button className={`${btn} w-full text-center`} onClick={() => c.setOpen(false)}>
            Continue shopping
          </button>
        ) : (
          <>
            <div className={cartRow}>
              <span>Subtotal</span>
              <b>{taka(c.subtotal)}</b>
            </div>
            <p className="text-[.8rem] text-muted">Delivery charge is added at checkout.</p>
            <button className={`${btn} w-full text-center`} onClick={c.goCheckout}>
              Checkout
            </button>
          </>
        )}
      </footer>
    </>
  );
}
