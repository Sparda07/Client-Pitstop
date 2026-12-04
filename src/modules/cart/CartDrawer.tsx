"use client";

import { useCart } from "./CartContext";
import { CartList } from "./CartList";
import { Checkout } from "./Checkout";
import { OrderDone } from "./OrderDone";

/** Floating cart button + the slide-in cart / checkout / done drawer. */
export function CartDrawer() {
  const c = useCart();
  const view = c.view === "done" && !c.last ? "cart" : c.view === "checkout" && !c.lines.length ? "cart" : c.view;
  const title = view === "checkout" ? "Checkout" : view === "done" ? "Order placed" : "Your cart";
  return (
    <>
      <button
        className={`fixed right-[1.2rem] bottom-[1.2rem] z-[60] grid h-14 w-14 cursor-pointer place-items-center rounded-full border-0 bg-brand shadow-[0_6px_24px_rgba(0,0,0,.5)] ${
          c.bump ? "animate-[bump_.35s] motion-reduce:animate-none" : ""
        }`}
        aria-label="Open cart"
        onClick={() => c.openCart("cart")}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[26px] w-[26px] fill-none stroke-black stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
          <path d="M3 4h2l2.4 11h10.2L20 7H6.2" />
          <circle cx="9" cy="19.5" r="1.4" />
          <circle cx="17" cy="19.5" r="1.4" />
        </svg>
        <span
          id="cartCount"
          hidden={!c.count}
          className="absolute -top-1 -right-1 h-[22px] min-w-[22px] rounded-[11px] bg-danger px-[5px] text-center [font:600_.75rem/22px_var(--font-sans)] text-white"
        >
          {c.count}
        </span>
      </button>
      <div className="fixed inset-0 z-[70] bg-black/65" hidden={!c.open} onClick={() => c.setOpen(false)} />
      <aside
        className={`fixed top-0 right-0 bottom-0 z-[80] flex w-[min(440px,100%)] flex-col border-l border-line bg-[#0d0d0d] [transition:transform_.25s] motion-reduce:[transition:none] ${
          c.open ? "visible [transform:none]" : "invisible [transform:translateX(105%)]"
        }`}
        role="dialog"
        aria-label="Shopping cart"
        aria-hidden={!c.open}
      >
        <header className="flex items-center justify-between border-b border-line px-[1.2rem] py-4">
          <h2 className="m-0 text-left text-[1.3rem] tracking-[0] normal-case">{title}</h2>
          <button className="cursor-pointer border-0 bg-transparent text-[1.2rem] text-ink" aria-label="Close" onClick={() => c.setOpen(false)}>
            ✕
          </button>
        </header>
        {view === "done" ? <OrderDone /> : view === "checkout" ? <Checkout /> : <CartList />}
      </aside>
    </>
  );
}

