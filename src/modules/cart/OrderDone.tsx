"use client";

import { motion } from "motion/react";
import { btn } from "@/components/site/styles";
import { SuccessBurst } from "@/components/site/SuccessBurst";
import { taka } from "@/lib/format";
import { useCart } from "./CartContext";
import { cartBody, cartFooter, cartRow, cartSum, cartTotalRow } from "./styles";

/** "Thank you" screen after an order (a confirmation also goes to the customer's email). */
export function OrderDone() {
  const { last: o, setOpen } = useCart();
  if (!o) return null;
  const cod = o.pay === "cod";
  return (
    <>
      <div className={cartBody}>
        <div className="grid gap-[.6rem] pt-2 text-center">
          <SuccessBurst size={84} />
          {/* the text rises in once the badge has popped */}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.45 }} className="grid gap-[.6rem]">
          <h3 className="text-[1.5rem] font-light">Thank you, {(o.name || "").split(" ")[0]}!</h3>
          <p>
            Your order number is <b>{o.orderNo}</b>.
          </p>
          <p>
            {cod ? (
              <>
                Please keep <b>{taka(o.total)}</b> ready for delivery.
              </>
            ) : (
              <>
                We will check your {o.pay === "bkash" ? "bKash" : "Nagad"} payment (TrxID {String(o.trx).toUpperCase()}) and confirm.
              </>
            )}
          </p>
          <p>
            We will call <b>{o.phone}</b> to confirm your order.
          </p>
          {o.email ? (
            <p className="text-[.9rem] text-soft">
              A confirmation was sent to <b className="break-all">{o.email}</b>. You will also get an email when your order is on the way.
            </p>
          ) : null}
          <div className={`${cartSum} mt-[.8rem] bg-panel p-4 text-left`}>
            {o.lines.map((l, i) => (
              <div className={cartRow} key={i}>
                <span>
                  {l.name} × {l.qty}
                </span>
                <span>{taka(l.price * l.qty)}</span>
              </div>
            ))}
            <div className={cartRow}>
              <span>Delivery</span>
              <span>{taka(o.delivery)}</span>
            </div>
            <div className={cartTotalRow}>
              <span>Total</span>
              <b>{taka(o.total)}</b>
            </div>
          </div>
          </motion.div>
        </div>
      </div>
      <footer className={cartFooter}>
        <button className={`${btn} w-full text-center`} onClick={() => setOpen(false)}>
          Continue shopping
        </button>
      </footer>
    </>
  );
}
