"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { useDebounced } from "@/lib/useDebounced";
import { useCart } from "@/modules/cart/CartContext";
import { SORTS, sortProducts, type SortKey } from "../sort";
import { ProductCard } from "./ProductCard";

const field = "rounded-[12px] border border-white/10 bg-white/[.04] font-sans text-[.92rem] text-ink transition-colors focus:border-brand/60 focus:outline-none";

/** Shop with a sticky toolbar: search, category pills with counts, sorting and an in-stock switch. Bikes are not listed here. */
export function Shop() {
  const { products, add } = useCart();
  const [cat, setCat] = useState("All");
  const [typed, setTyped] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");
  const [inStock, setInStock] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const pills = useRef<Record<string, HTMLButtonElement | null>>({});

  const q = useDebounced(typed, 150).trim().toLowerCase();
  const items = products.filter((p) => p.category !== "Bikes");
  const matching = items.filter((p) => (p.name + " " + p.category).toLowerCase().includes(q) && (!inStock || p.qty > 0));
  const cats = ["All", ...new Set(items.map((p) => p.category))];
  const count = (c: string) => (c === "All" ? matching.length : matching.filter((p) => p.category === c).length);
  const list = sortProducts(
    matching.filter((p) => cat === "All" || p.category === cat),
    sort,
  );

  /** After a change, bring the top of the results back into view if the visitor had scrolled past it. */
  function toResults() {
    const el = grid.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 180;
    if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
  }
  function pick(c: string) {
    setCat(c);
    pills.current[c]?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    toResults();
  }

  return (
    <>
      <div className="sticky top-[76px] z-20 mb-5 rounded-[18px] border border-white/10 bg-[rgba(14,14,14,.82)] p-2 shadow-[0_18px_40px_-20px_rgba(0,0,0,.9)] backdrop-blur-xl max-[560px]:top-[68px]">
        <div className="flex flex-wrap items-center gap-2">
          {/* search */}
          <label className="relative min-w-0 flex-1">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 fill-none stroke-muted stroke-2 [stroke-linecap:round]">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              id="search"
              type="search"
              value={typed}
              placeholder="Search helmets, gloves, oil…"
              aria-label="Search products"
              className={`${field} w-full py-[.6rem] pr-9 pl-10 [&::-webkit-search-cancel-button]:hidden`}
              onChange={(e) => {
                setTyped(e.target.value);
                setCat("All");
              }}
            />
            {typed ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setTyped("")}
                className="absolute top-1/2 right-2 grid h-6 w-6 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-0 bg-white/10 p-0 text-[.8rem] text-ink hover:bg-brand hover:text-black"
              >
                ✕
              </button>
            ) : null}
          </label>

          {/* categories */}
          <div
            role="group"
            aria-label="Categories"
            className="relative order-3 flex min-w-0 basis-full gap-1 overflow-x-auto border-t border-white/[.06] pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {cats.map((c) => {
              const on = c === cat;
              return (
                <button
                  key={c}
                  ref={(el) => {
                    pills.current[c] = el;
                  }}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pick(c)}
                  className={`relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[12px] border-0 bg-transparent px-3.5 py-[.55rem] font-sans text-[.88rem] font-medium whitespace-nowrap transition-colors ${
                    on ? "text-black" : "text-soft hover:bg-white/[.05] hover:text-ink"
                  }`}
                >
                  {on ? <motion.span layoutId="shop-cat" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="absolute inset-0 rounded-[12px] bg-brand shadow-[0_6px_20px_-6px_rgba(253,190,10,.6)]" /> : null}
                  <span className="relative">{c}</span>
                  <span className={`relative rounded-full px-1.5 text-[.7rem] leading-[1.5] ${on ? "bg-black/15" : "bg-white/[.07] text-muted"}`}>{count(c)}</span>
                </button>
              );
            })}
          </div>

          {/* sort */}
          <label className="relative max-w-[46%] shrink-0 max-[560px]:w-[128px]">
            <span className="sr-only">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className={`${field} w-full cursor-pointer appearance-none truncate py-[.6rem] pr-9 pl-3.5`}>
              {SORTS.map(([k, label]) => (
                <option key={k} value={k} className="bg-[#141414]">
                  {label}
                </option>
              ))}
            </select>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 fill-none stroke-muted stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </label>
        </div>
      </div>

      {/* result line + in-stock switch */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-[.88rem] text-muted">
        <p aria-live="polite">
          <b className="font-semibold text-ink">{list.length}</b> {list.length === 1 ? "product" : "products"}
          {cat !== "All" ? (
            <>
              {" "}
              in <span className="text-ink">{cat}</span>
            </>
          ) : null}
          {q ? (
            <>
              {" "}
              for “<span className="text-ink">{typed.trim()}</span>”
            </>
          ) : null}
        </p>
        <label className="flex cursor-pointer items-center gap-2.5 select-none">
          <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="peer sr-only" />
          <span className="relative h-[22px] w-[40px] rounded-full bg-white/10 transition-colors peer-checked:bg-brand peer-focus-visible:outline-2 peer-focus-visible:outline-brand after:absolute after:top-[3px] after:left-[3px] after:h-4 after:w-4 after:rounded-full after:bg-ink after:transition-transform peer-checked:after:translate-x-[18px] peer-checked:after:bg-black" />
          In stock only
        </label>
      </div>

      <motion.div ref={grid} layout className="grid grid-cols-3 gap-[1.1rem] max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p, i) => (
            <motion.div
              key={p.id ?? "f" + p.name}
              layout
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
              transition={{ duration: 0.3, delay: Math.min(i, 8) * 0.03 }}
            >
              <ProductCard p={p} add={add} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {!list.length ? (
        <div className="grid place-items-center gap-2 rounded-[18px] border border-dashed border-white/12 px-6 py-14 text-center">
          <p className="text-ink">No products found.</p>
          <button
            type="button"
            onClick={() => {
              setTyped("");
              setCat("All");
              setInStock(false);
            }}
            className="cursor-pointer border-0 bg-transparent p-0 font-sans text-[.9rem] text-brand underline"
          >
            Clear search and filters
          </button>
        </div>
      ) : null}
    </>
  );
}
