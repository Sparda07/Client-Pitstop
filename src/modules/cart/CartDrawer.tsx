"use client";

import { useCart } from "./CartContext";
import { CartList } from "./CartList";
import { Checkout } from "./Checkout";
import { OrderDone } from "./OrderDone";

/** The slide-in cart / checkout / done drawer. (The cart button sits in the header.) */
export function CartDrawer() {
  const c = useCart();
  const view = c.view === "done" && !c.last ? "cart" : c.view === "checkout" && !c.lines.length ? "cart" : c.view;
  const title = view === "checkout" ? "Checkout" : view === "done" ? "Order placed" : "Your cart";
  return (
    <>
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

