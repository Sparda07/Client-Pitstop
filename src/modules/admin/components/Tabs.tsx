"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/admin/icons";

export const TABS = [
  ["overview", "Overview"],
  ["products", "Products"],
  ["orders", "Orders"],
  ["bikes", "Used bikes"],
  ["customers", "Customers"],
  ["suppliers", "Suppliers"],
  ["settings", "Settings"],
] as const;

export type TabKey = (typeof TABS)[number][0];

const SLIDE = { type: "spring", stiffness: 420, damping: 34 } as const;

/**
 * Tab bar. A soft pill follows the mouse, a glowing yellow line slides to the open tab,
 * and Orders shows a pulsing red badge with the number of pending orders.
 */
export function Tabs({ tab, pending, onChange }: { tab: TabKey; pending: number; onChange: (tab: TabKey) => void }) {
  const [hovered, setHovered] = useState<TabKey | null>(null);
  const bar = useRef<HTMLDivElement>(null);

  // On a narrow screen the bar scrolls sideways: keep the open tab in view.
  useEffect(() => {
    bar.current?.querySelector<HTMLElement>(`[data-tab="${tab}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [tab]);

  return (
    <div className="m-auto max-w-[1200px] px-[5vw]">
      <div
        ref={bar}
        role="tablist"
        aria-label="Sections"
        onMouseLeave={() => setHovered(null)}
        className="flex flex-nowrap gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {TABS.map(([key, label]) => {
          const isOpen = tab === key;
          return (
            <button
              key={key}
              data-tab={key}
              role="tab"
              aria-selected={isOpen}
              onClick={() => onChange(key)}
              onMouseEnter={() => setHovered(key)}
              className={`relative flex cursor-pointer items-center gap-2 border-0 bg-transparent px-[1rem] py-[.75rem] font-sans text-[.92rem] leading-[normal] font-medium whitespace-nowrap transition-colors duration-200 ${
                isOpen ? "text-brand" : "text-[#9a9a9a] hover:text-ink"
              }`}
            >
              {hovered === key && (
                <motion.span layoutId="tab-hover" transition={SLIDE} aria-hidden="true" className="absolute inset-x-0 inset-y-[6px] rounded-[10px] bg-white/[.06]" />
              )}
              <Icon name={key} className="relative h-[17px] w-[17px]" />
              <span className="relative">{label}</span>
              {key === "orders" && pending ? (
                <span className="relative ml-0.5 grid">
                  <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-danger/60" />
                  <span className="relative rounded-full bg-danger px-[.45rem] text-[.72rem] leading-[1.35rem] text-white">{pending}</span>
                </span>
              ) : null}
              {isOpen && (
                <motion.span
                  layoutId="tab-active"
                  transition={SLIDE}
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-brand shadow-[0_0_12px_2px_rgba(253,190,10,.5)]"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
