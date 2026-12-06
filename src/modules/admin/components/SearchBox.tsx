"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDebounced } from "@/lib/useDebounced";
import { Icon, type IconName } from "@/components/admin/icons";
import type { Intent } from "../intents";
import { searchAll, type SearchHit } from "../search";
import type { SectionKey } from "../sections";

const KIND_ICON: Record<SearchHit["kind"], IconName> = { order: "orders", customer: "customers", product: "products", bike: "bikes" };

/** Search across orders, customers, products and bikes. Ctrl/⌘+K jumps here. */
export function SearchBox({ data, go }: { data: Parameters<typeof searchAll>[1]; go: (key: SectionKey, intent?: Intent) => void }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const searched = useDebounced(q, 120);
  const hits = useMemo(() => searchAll(searched, data), [searched, data]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
        input.current?.select();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  function choose(h: SearchHit) {
    go(h.section, h.intent);
    setQ("");
    setOpen(false);
    input.current?.blur();
  }

  return (
    <div className="relative w-full max-w-[400px]">
      <label className="flex items-center gap-2 rounded-[12px] border border-line bg-panel px-3 transition-colors focus-within:border-brand/60">
        <Icon name="search" className="h-[17px] w-[17px] text-muted" />
        <input
          ref={input}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setAt(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") (e.preventDefault(), setAt((a) => Math.min(a + 1, hits.length - 1)));
            else if (e.key === "ArrowUp") (e.preventDefault(), setAt((a) => Math.max(a - 1, 0)));
            else if (e.key === "Enter" && hits[at]) (e.preventDefault(), choose(hits[at]));
            else if (e.key === "Escape") (setOpen(false), input.current?.blur());
          }}
          placeholder="Search orders, customers, products…"
          aria-label="Search"
          className="min-w-0 flex-1 !border-0 !bg-transparent !px-0 !py-[.6rem] text-[.9rem] focus:outline-none"
        />
        <kbd className="rounded-[6px] border border-line px-1.5 text-[.68rem] text-muted max-[640px]:hidden">Ctrl K</kbd>
      </label>
      <AnimatePresence>
        {open && q.trim() && (
          <motion.ul
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            role="listbox"
            className="absolute inset-x-0 top-full z-30 m-0 mt-2 grid list-none gap-0.5 overflow-hidden rounded-[14px] border border-line bg-panel p-1.5 shadow-[0_20px_50px_-12px_rgba(0,0,0,.9)]"
          >
            {hits.length ? (
              hits.map((h, i) => (
                <li key={h.kind + h.label + i} role="option" aria-selected={i === at}>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setAt(i)}
                    onClick={() => choose(h)}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-[10px] border-0 px-3 py-2 text-left font-sans ${i === at ? "bg-brand/10 text-ink" : "bg-transparent text-soft"}`}
                  >
                    <Icon name={KIND_ICON[h.kind]} className={`h-4 w-4 ${i === at ? "text-brand" : "text-muted"}`} />
                    <span className="min-w-0 flex-1 truncate text-[.9rem]">{h.label}</span>
                    <span className="truncate text-[.75rem] text-muted">{h.sub}</span>
                  </button>
                </li>
              ))
            ) : (
              <li className="px-3 py-3 text-[.88rem] text-muted">Nothing found for “{q.trim()}”</li>
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
