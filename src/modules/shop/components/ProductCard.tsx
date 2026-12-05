"use client";

import Link from "next/link";
import { useState } from "react";
import { addBtn } from "@/components/site/styles";
import { mailTo, stockOf, taka, type StockLevel } from "@/lib/format";
import type { PublicProduct } from "@/modules/products/types";

const BADGE: Record<StockLevel, string> = { in: "bg-brand", low: "bg-warn", out: "bg-danger text-white" };
const lift = "[transition:transform_.25s_ease]";

/** Product card in the shop. Products with options get a dropdown; each option has its own price and stock. */
export function ProductCard({ p, add }: { p: PublicProduct; add: (productId: number, variantId?: number) => void }) {
  const vs = p.variants || [];
  const firstOk = vs.find((v) => v.qty > 0) || vs[0];
  const [vid, setVid] = useState(firstOk ? firstOk.id : 0);
  const v = vs.find((x) => x.id === vid) || firstOk || null;
  const price = v ? v.price : p.price;
  const qty = v ? v.qty : p.qty;
  const st = stockOf({ qty });
  const bike = p.category === "Bikes";
  const name = p.name + (v ? " (" + v.label + ")" : "");
  const msg = `Hi, I'm interested in: ${name}${typeof price === "number" ? " (" + taka(price) + ")" : ""}`;
  const canCart = p.id && typeof price === "number" && price > 0;
  const img = (v && v.img) || p.img;
  const button = `${addBtn} [transition:background_.2s_ease,color_.2s_ease,transform_.2s_ease,box-shadow_.2s_ease] group-hover:shadow-[0_6px_18px_rgba(253,190,10,0.18)] group-focus-within:shadow-[0_6px_18px_rgba(253,190,10,0.18)] active:[transform:scale(0.96)]`;

  return (
    <article
      tabIndex={0}
      className="group flex flex-col overflow-hidden border border-line bg-page [transition:transform_.25s_ease,border-color_.25s_ease,box-shadow_.25s_ease] hover:border-brand hover:[transform:translateY(-6px)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.35)] focus-within:border-brand focus-within:[transform:translateY(-6px)] focus-within:shadow-[0_14px_34px_rgba(0,0,0,0.35)] motion-reduce:[transition:none] motion-reduce:hover:[transform:none] motion-reduce:focus-within:[transform:none]"
    >
      {/* Picture and name open the product page (sample products without an id have none). */}
      <Thumb href={p.id ? `/products/${p.id}` : undefined}>
        {img ? (
          <img
            src={img}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover [transition:transform_.45s_cubic-bezier(0.2,0.8,0.2,1),filter_.25s_ease] group-hover:[transform:scale(1.07)] group-hover:brightness-[1.05] group-focus-within:[transform:scale(1.07)] group-focus-within:brightness-[1.05] motion-reduce:[transition:none] motion-reduce:group-hover:[transform:none] motion-reduce:group-focus-within:[transform:none]"
          />
        ) : null}
        <span className={`absolute top-[.8rem] left-0 px-[.7rem] py-[.1rem] text-[.75rem] font-medium text-black ${BADGE[st.cls]}`}>{st.text}</span>
      </Thumb>
      <div className="flex flex-1 flex-col gap-[.2rem] p-4">
        <small className="text-[.8rem] text-muted">{p.category}</small>
        <h3 className={`text-[1.1rem] font-normal ${lift} group-hover:[transform:translateX(3px)] group-hover:text-brand group-focus-within:[transform:translateX(3px)] group-focus-within:text-brand motion-reduce:[transition:none]`}>
          {p.id ? (
            <Link href={`/products/${p.id}`} className="no-underline">
              {p.name}
            </Link>
          ) : (
            p.name
          )}
        </h3>
        {p.desc ? <p className={`mt-[.3rem] text-[.85rem] leading-[1.5] text-muted ${lift}`}>{p.desc}</p> : null}
        {vs.length > 0 && v && (
          <select
            className="mt-2 mb-[.2rem] w-full rounded-[6px] border border-[#2a2a2a] bg-[#1e1e1e] px-[.6rem] py-2 font-sans text-[.9rem] leading-[1.7] font-light text-[#f4f4f4]"
            aria-label="Choose option"
            value={v.id}
            onChange={(e) => setVid(Number(e.target.value))}
          >
            {vs.map((x) => (
              <option key={x.id} value={x.id} disabled={x.qty <= 0}>
                {x.label}
                {x.qty <= 0 ? " (out of stock)" : ""}
              </option>
            ))}
          </select>
        )}
        <div className={`mt-auto flex items-center justify-between pt-[.8rem] ${lift}`}>
          <span className="font-medium text-brand">{taka(price)}</span>
          {st.cls === "out" ? null : canCart ? (
            <button className={`${button} cursor-pointer border-0 [font-family:inherit]`} onClick={() => add(p.id!, v ? v.id : 0)}>
              Add to cart
            </button>
          ) : (
            p.id ? (
              <Link className={button} href={`/products/${p.id}`}>
                {bike ? "Enquire" : "Order"}
              </Link>
            ) : (
              <a className={button} href={mailTo(`Product: ${name}`, msg)}>
                {bike ? "Enquire" : "Order"}
              </a>
            )
          )}
        </div>
      </div>
    </article>
  );
}

/** Picture area of the card; a link to the product page when `href` is set. */
function Thumb({ href, children }: { href?: string; children: React.ReactNode }) {
  const cls = "relative block aspect-[4/3] overflow-hidden bg-raised";
  return href ? (
    <Link href={href} className={cls} tabIndex={-1}>
      {children}
    </Link>
  ) : (
    <div className={cls}>{children}</div>
  );
}
