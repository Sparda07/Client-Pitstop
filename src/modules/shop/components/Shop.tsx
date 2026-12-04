"use client";

import { useState } from "react";
import { chip } from "@/components/site/styles";
import { useCart } from "@/modules/cart/CartContext";
import { ProductCard } from "./ProductCard";

/** Shop with search and category filter. Bikes are not listed here. */
export function Shop() {
  const { products, add } = useCart();
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const items = products.filter((p) => p.category !== "Bikes");
  const cats = ["All", ...new Set(items.map((p) => p.category))];
  const list = items.filter((p) => (cat === "All" || p.category === cat) && (p.name + p.category).toLowerCase().includes(q));
  return (
    <>
      <input
        id="search"
        type="search"
        placeholder="Search helmets, gloves, oil…"
        aria-label="Search"
        className="mx-auto mb-4 block w-[min(100%,360px)] border border-line bg-raised px-4 py-[.65rem] font-sans text-[1rem] leading-[1.7] font-light text-ink"
        onChange={(e) => {
          setQ(e.target.value.trim().toLowerCase());
          setCat("All");
        }}
      />
      <div className="flex flex-wrap justify-center gap-2">
        {cats.map((c) => (
          <button key={c} className={chip} aria-pressed={c === cat} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="mt-[1.6rem] grid grid-cols-3 gap-[1.1rem] max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
        {list.length ? list.map((p, i) => <ProductCard key={p.id ?? "f" + i} p={p} add={add} />) : <p className="text-muted">No products found.</p>}
      </div>
    </>
  );
}
