"use client";

import { useState } from "react";
import { btn } from "@/components/site/styles";
import { stockOf, taka, type StockLevel } from "@/lib/format";
import { EnquiryForm } from "@/modules/contact/components/EnquiryForm";
import { useCart } from "@/modules/cart/CartContext";
import type { PublicProduct } from "@/modules/products/types";

const BADGE: Record<StockLevel, string> = { in: "bg-brand text-black", low: "bg-warn text-black", out: "bg-danger text-white" };

/** Product page: big photo, options as buttons, price, stock and Add to cart (or an email enquiry form for items without a price). */
export function ProductDetail({ p }: { p: PublicProduct }) {
  const { add } = useCart();
  const vs = p.variants || [];
  const firstOk = vs.find((v) => v.qty > 0) || vs[0];
  const [vid, setVid] = useState(firstOk ? firstOk.id : 0);
  const v = vs.find((x) => x.id === vid) || firstOk || null;
  const price = v ? v.price : p.price;
  const st = stockOf({ qty: v ? v.qty : p.qty });
  const name = p.name + (v ? " (" + v.label + ")" : "");
  const img = (v && v.img) || p.img;
  const canCart = p.id && typeof price === "number" && price > 0;
  const msg = `Hi, I'm interested in: ${name}${typeof price === "number" ? " (" + taka(price) + ")" : ""}`;

  return (
    <div className="grid grid-cols-[1.1fr_1fr] items-start gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-8">
      <div className="group relative aspect-square overflow-hidden rounded-[16px] border border-line bg-raised">
        {img ? (
          <img src={img} alt={name} className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
        ) : (
          <div className="grid h-full place-items-center text-muted">No photo yet</div>
        )}
        <span className={`absolute top-4 left-4 rounded-full px-3 py-1 text-[.75rem] font-medium ${BADGE[st.cls]}`}>{st.text}</span>
      </div>

      <div className="grid gap-5">
        <div>
          <small className="text-[.8rem] tracking-[.12em] text-muted uppercase">{p.category}</small>
          <h2 className="mt-2 text-[clamp(1.8rem,4vw,2.6rem)] font-light">{p.name}</h2>
        </div>
        <p className="text-[1.8rem] font-medium text-brand">{taka(price)}</p>

        {vs.length > 0 && (
          <div>
            <p className="mb-2 text-[.85rem] text-muted">Choose an option</p>
            <div className="flex flex-wrap gap-2">
              {vs.map((x) => {
                const selected = x.id === v?.id;
                return (
                  <button
                    key={x.id}
                    type="button"
                    disabled={x.qty <= 0}
                    aria-pressed={selected}
                    onClick={() => setVid(x.id)}
                    className={`cursor-pointer rounded-[10px] border px-4 py-2 font-sans text-[.9rem] transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                      selected ? "border-brand bg-brand/10 text-brand" : "border-line bg-raised text-ink hover:border-brand/60"
                    }`}
                  >
                    {x.label}
                    {x.qty <= 0 ? " · out of stock" : ""}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {st.cls === "out" ? (
          <p className="text-danger">This item is out of stock right now.</p>
        ) : canCart ? (
          <button className={`${btn} w-full max-w-[320px] text-center`} onClick={() => add(p.id!, v ? v.id : 0)}>
            Add to cart
          </button>
        ) : (
          <div className="rounded-[16px] border border-line bg-panel p-5">
            <p className="mb-3 text-[.9rem] text-soft">{p.category === "Bikes" ? "Ask about this bike" : "Ask for the price or order"} by email – we reply to your inbox.</p>
            <EnquiryForm compact topic={`Product: ${name}`} defaultMessage={msg} submitLabel="Send enquiry" />
          </div>
        )}

        {p.desc ? <p className="border-t border-line pt-5 leading-[1.7] whitespace-pre-line text-soft">{p.desc}</p> : null}
      </div>
    </div>
  );
}
