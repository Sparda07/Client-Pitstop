"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/admin/icons";
import type { Intent } from "../intents";
import type { SectionKey } from "../sections";

const ITEMS: [string, IconName, SectionKey, Intent][] = [
  ["Add product", "products", "products", { type: "newProduct" }],
  ["Add used bike", "bikes", "bikes", { type: "newBike" }],
  ["New purchase", "suppliers", "suppliers", { type: "newPurchase" }],
  ["Add supplier", "customers", "suppliers", { type: "newSupplier" }],
];

/** "+ New" button with the quick add actions. */
export function NewMenu({ go }: { go: (key: SectionKey, intent?: Intent) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", off);
    document.addEventListener("keydown", esc);
    return () => (document.removeEventListener("mousedown", off), document.removeEventListener("keydown", esc));
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex cursor-pointer items-center gap-1.5 rounded-[12px] border-0 bg-brand px-4 py-[.62rem] font-sans text-[.9rem] font-semibold text-black transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-[0_8px_22px_-6px_rgba(253,190,10,.6)]"
      >
        <Icon name="plus" className={`h-[17px] w-[17px] transition-transform duration-200 ${open ? "rotate-45" : ""}`} />
        <span className="max-[520px]:hidden">New</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full right-0 z-30 m-0 mt-2 grid w-[210px] origin-top-right list-none gap-0.5 rounded-[14px] border border-line bg-panel p-1.5 shadow-[0_20px_50px_-12px_rgba(0,0,0,.9)]"
          >
            {ITEMS.map(([label, icon, key, intent]) => (
              <li key={label}>
                <button
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    go(key, intent);
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-[10px] border-0 bg-transparent px-3 py-2 text-left font-sans text-[.9rem] text-soft hover:bg-brand/10 hover:text-ink"
                >
                  <Icon name={icon} className="h-4 w-4 text-brand" />
                  {label}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
