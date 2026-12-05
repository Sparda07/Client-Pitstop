"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { btn } from "@/components/site/styles";
import { stockOf, taka } from "@/lib/format";
import { useCart } from "@/modules/cart/CartContext";
import type { PublicProduct } from "@/modules/products/types";
import { ProductCard } from "@/modules/shop/components/ProductCard";
import { homeSection, SectionTitle } from "./SectionTitle";

/** "Featured": the first featured product as a big spotlight, the others as cards. Hidden when nothing is featured. */
export function FeaturedProducts({ products }: { products: PublicProduct[] }) {
  const { add } = useCart();
  if (!products.length) return null;
  const [top, ...rest] = products;
  return (
    <section className={homeSection} aria-label="Featured products">
      <SectionTitle eyebrow="Hand-picked" title="Featured" link={["/products", "All products"]} />
      <Spotlight p={top} add={add} />
      {rest.length ? (
        <div className="mt-5 grid grid-cols-4 gap-5 max-[1000px]:grid-cols-3 max-[760px]:grid-cols-2 max-[480px]:grid-cols-1">
          {rest.slice(0, 4).map((p) => (
            <ProductCard key={p.id} p={p} add={add} />
          ))}
        </div>
      ) : null}
    </section>
  );
}

function Spotlight({ p, add }: { p: PublicProduct; add: (id: number, variantId?: number) => void }) {
  const v = p.variants?.find((x) => x.qty > 0) ?? p.variants?.[0];
  const price = v ? v.price : p.price;
  const st = stockOf({ qty: v ? v.qty : p.qty });
  const canCart = p.id && typeof price === "number" && price > 0 && st.cls !== "out";
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      className="group relative grid grid-cols-[1.1fr_1fr] overflow-hidden rounded-[26px] border border-line bg-panel max-[760px]:grid-cols-1"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-brand/20 blur-[90px]" />
      <Link href={`/products/${p.id}`} className="relative block aspect-[4/3] overflow-hidden bg-raised no-underline max-[760px]:aspect-[16/10]">
        {p.img ? (
          <img src={(v && v.img) || p.img} alt={p.name} className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]" />
        ) : (
          <div className="grid h-full place-items-center text-muted">No photo yet</div>
        )}
        <span className="absolute top-5 left-5 rounded-full bg-brand px-3 py-1 text-[.72rem] font-semibold tracking-[.1em] text-black uppercase">Featured</span>
      </Link>
      <div className="relative flex flex-col justify-center gap-4 p-10 max-[560px]:p-6">
        <small className="text-[.8rem] tracking-[.12em] text-muted uppercase">{p.category}</small>
        <h3 className="text-[clamp(1.8rem,3.5vw,2.6rem)] font-light">{p.name}</h3>
        {p.desc ? <p className="line-clamp-3 text-soft">{p.desc}</p> : null}
        <p className="text-[1.8rem] font-medium text-brand">{taka(price)}</p>
        <div className="flex flex-wrap gap-3">
          {canCart ? (
            <button className={btn} onClick={() => add(p.id!, v ? v.id : 0)}>
              Add to cart
            </button>
          ) : null}
          <Link href={`/products/${p.id}`} className="inline-flex items-center rounded-[2px] border border-white/15 px-6 py-[.65rem] text-[.95rem] font-medium text-ink no-underline transition-colors hover:border-brand hover:text-brand">
            View details
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

/** "Best sellers": a row of product cards that scrolls sideways, with arrow buttons. */
export function BestSellers({ products }: { products: PublicProduct[] }) {
  const { add } = useCart();
  const row = useRef<HTMLDivElement>(null);
  if (!products.length) return null;
  const scroll = (d: number) => row.current?.scrollBy({ left: d * row.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className={homeSection} aria-label="Best sellers">
      <div className="flex items-end justify-between gap-4">
        <div className="flex-1">
          <SectionTitle eyebrow="Riders' favourites" title="Best sellers" link={["/products", "Shop all"]} />
        </div>
        <div className="mb-8 flex gap-2 max-[560px]:hidden">
          {[-1, 1].map((d) => (
            <button
              key={d}
              onClick={() => scroll(d)}
              aria-label={d > 0 ? "Scroll right" : "Scroll left"}
              className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-line bg-panel text-ink transition-colors hover:border-brand hover:bg-brand hover:text-black"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className={`h-5 w-5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round] ${d < 0 ? "rotate-180" : ""}`}>
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <div
        ref={row}
        className="-mx-2 flex snap-x snap-mandatory gap-5 overflow-x-auto px-2 pt-2 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: Math.min(i, 4) * 0.07 }}
            className="relative w-[calc((100%-3*1.25rem)/4)] shrink-0 snap-start max-[1000px]:w-[calc((100%-2*1.25rem)/3)] max-[760px]:w-[calc((100%-1.25rem)/2)] max-[480px]:w-[82%]"
          >
            {i < 3 ? (
              <span className="absolute -top-2 -right-2 z-10 grid h-9 w-9 place-items-center rounded-full bg-brand text-[.85rem] font-bold text-black shadow-[0_6px_16px_-4px_rgba(253,190,10,.6)]">
                #{i + 1}
              </span>
            ) : null}
            <ProductCard p={p} add={add} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
