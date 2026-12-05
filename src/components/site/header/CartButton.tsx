"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCart } from "@/modules/cart/CartContext";

/** Cart icon in the header with the number of items; it bumps when something is added. */
export function CartButton() {
  const c = useCart();
  return (
    <button
      type="button"
      aria-label={c.count ? `Open cart, ${c.count} items` : "Open cart"}
      onClick={() => c.openCart("cart")}
      className={`relative grid h-11 w-11 cursor-pointer place-items-center rounded-[10px] border-0 bg-transparent text-ink transition-colors hover:bg-white/[.07] hover:text-brand ${
        c.bump ? "animate-[bump_.35s] motion-reduce:animate-none" : ""
      }`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[23px] w-[23px] fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
        <path d="M3 4h2l2.4 11h10.2L20 7H6.2" />
        <circle cx="9" cy="19.5" r="1.4" />
        <circle cx="17" cy="19.5" r="1.4" />
      </svg>
      <AnimatePresence>
        {c.count ? (
          <motion.span
            key={c.count}
            id="cartCount"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 22 }}
            className="absolute top-0.5 right-0.5 h-[19px] min-w-[19px] rounded-full bg-brand px-[5px] text-center text-[.68rem] leading-[19px] font-bold text-black shadow-[0_0_10px_rgba(253,190,10,.6)]"
          >
            {c.count}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </button>
  );
}
