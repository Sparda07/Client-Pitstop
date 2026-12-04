"use client";

import { btn } from "@/components/site/styles";
import { taka, wa } from "@/lib/format";
import { useCart } from "./CartContext";
import { cartBody, cartFooter, cartLink, cartRow, cartSum, cartTotalRow } from "./styles";

/** "Thank you" screen after an order, with a WhatsApp copy of the order. */
export function OrderDone() {
  const { last: o, setOpen } = useCart();
  if (!o) return null;
  const cod = o.pay === "cod";
  const text =
    `New order ${o.orderNo}\nName: ${o.name}\nPhone: ${o.phone}\nAddress: ${o.address}, ${o.district}\n` +
    o.lines.map((l) => `- ${l.name} x${l.qty} = ${taka(l.price * l.qty)}`).join("\n") +
    `\nDelivery: ${taka(o.delivery)}\nTotal: ${taka(o.total)}\nPayment: ${cod ? "Cash on Delivery" : o.pay + " TrxID " + String(o.trx).toUpperCase()}`;
  return (
    <>
      <div className={cartBody}>
        <div className="grid gap-[.6rem] pt-4 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand text-[1.8rem] text-black">✓</div>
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
        </div>
      </div>
      <footer className={cartFooter}>
        <a className={`${btn} w-full text-center`} target="_blank" rel="noopener noreferrer" href={wa(text)}>
          Send order on WhatsApp
        </a>
        <button className={cartLink} onClick={() => setOpen(false)}>
          Continue shopping
        </button>
      </footer>
    </>
  );
}
