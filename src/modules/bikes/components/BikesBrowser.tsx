"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { chip } from "@/components/site/styles";
import type { UsedBike } from "../types";
import { BikeCard } from "./BikeCard";

const SORTS = {
  recommended: "Recommended",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  odo: "Lowest ODO",
  year: "Newest model",
} as const;
type Sort = keyof typeof SORTS;

/** Bike list with search, brand filter and sorting. */
export function BikesBrowser({ bikes }: { bikes: UsedBike[] }) {
  const [brand, setBrand] = useState("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("recommended");
  const brands = useMemo(() => ["All", ...new Set(bikes.map((b) => b.brand).filter(Boolean))], [bikes]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const shown = bikes.filter((b) => (brand === "All" || b.brand === brand) && (b.title + " " + b.brand).toLowerCase().includes(term));
    const sold = (b: UsedBike) => (b.status === "sold" ? 1 : 0); // sold bikes always after the ones for sale
    const by: Record<Sort, (a: UsedBike, b: UsedBike) => number> = {
      recommended: () => 0,
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      odo: (a, b) => a.odo - b.odo,
      year: (a, b) => (b.year ?? 0) - (a.year ?? 0),
    };
    return [...shown].sort((a, b) => sold(a) - sold(b) || by[sort](a, b));
  }, [bikes, brand, q, sort]);

  if (!bikes.length) {
    return (
      <div className="rounded-[18px] border border-dashed border-line px-6 py-16 text-center">
        <p className="text-[1.2rem] font-normal">No bikes listed right now</p>
        <p className="mt-2 text-muted">New arrivals come in often – check back soon or send us a message from the Contact page.</p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input
          type="search"
          placeholder="Search model or brand…"
          aria-label="Search bikes"
          onChange={(e) => setQ(e.target.value)}
          className="max-w-[300px] flex-[1_1_220px] rounded-[10px]"
        />
        <div className="flex flex-[2_1_300px] flex-wrap gap-2">
          {brands.map((b) => (
            <button key={b} className={chip} aria-pressed={b === brand} onClick={() => setBrand(b)}>
              {b}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-muted">
          Sort
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="w-auto rounded-[10px] py-2">
            {Object.entries(SORTS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="mb-4 text-[.85rem] text-muted">
        {list.length} {list.length === 1 ? "bike" : "bikes"}
      </p>
      <motion.div layout className="grid grid-cols-3 gap-5 max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
        <AnimatePresence mode="popLayout">
          {list.map((b) => (
            <motion.div
              key={b.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3 }}
            >
              <BikeCard bike={b} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {!list.length ? <p className="py-10 text-center text-muted">No bikes match. Try another search.</p> : null}
    </>
  );
}
