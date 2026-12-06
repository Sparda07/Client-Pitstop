"use client";

import { motion } from "motion/react";
import { Icon } from "@/components/admin/icons";
import { pathOf, SECTIONS, type SectionKey } from "../sections";
import type { Badges } from "./Sidebar";

/** The sections used most on a phone; everything else is under "More" (the side menu). */
const MAIN: SectionKey[] = ["dashboard", "orders", "bookings", "products"];
const SHORT: Partial<Record<SectionKey, string>> = { dashboard: "Home" };

/** Phone and tablet: a tab bar at the bottom of the screen, within reach of the thumb. */
export function BottomNav({ section, go, badges, onMore }: { section: SectionKey; go: (key: SectionKey) => void; badges: Badges; onMore: () => void }) {
  const tab = "relative flex flex-1 cursor-pointer flex-col items-center gap-[3px] border-0 bg-transparent px-1 pt-2 pb-1.5 font-sans text-[.68rem] font-medium no-underline";
  const more = !MAIN.includes(section);
  return (
    <nav
      aria-label="Main sections"
      className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-[rgba(10,10,10,.92)] pb-[env(safe-area-inset-bottom)] backdrop-blur-xl min-[1024px]:hidden"
    >
      {MAIN.map((key) => {
        const s = SECTIONS.find((x) => x.key === key)!;
        const active = key === section;
        const b = badges[key];
        return (
          <a
            key={key}
            href={pathOf(key)}
            aria-current={active ? "page" : undefined}
            onClick={(e) => {
              e.preventDefault();
              go(key);
            }}
            className={`${tab} ${active ? "text-brand" : "text-muted"}`}
          >
            {active && <motion.span layoutId="bottom-tab" className="absolute top-0 h-[3px] w-8 rounded-b-full bg-brand shadow-[0_0_10px_rgba(253,190,10,.6)]" />}
            <span className="relative">
              <Icon name={s.icon} className="h-[22px] w-[22px]" />
              {b && b.n > 0 ? (
                <span className="absolute -top-1.5 -right-2.5 min-w-[1.1rem] rounded-full bg-danger px-1 text-center text-[.6rem] leading-[1.1rem] font-bold text-white">{b.n}</span>
              ) : null}
            </span>
            {SHORT[key] ?? s.label}
          </a>
        );
      })}
      <button type="button" onClick={onMore} className={`${tab} ${more ? "text-brand" : "text-muted"}`}>
        {more && <span className="absolute top-0 h-[3px] w-8 rounded-b-full bg-brand" />}
        <Icon name="menu" className="h-[22px] w-[22px]" />
        More
      </button>
    </nav>
  );
}
