"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { SITE } from "@/config/site";
import { tel } from "@/lib/format";
import { BookButton } from "./BookButton";
import { isActiveLink, NAV_LINKS } from "./links";

const line = "absolute right-[11px] left-[11px] h-[2px] rounded-full bg-current transition-[top,transform,opacity] duration-300";

/** Three lines that turn into an ✕ when the menu is open. */
export function MenuButton({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls="mobile-menu"
      aria-label={open ? "Close menu" : "Open menu"}
      onClick={onToggle}
      className="group relative hidden h-11 w-11 cursor-pointer rounded-[10px] border-0 bg-transparent p-0 text-brand transition-colors hover:bg-white/[.06] max-[900px]:block"
    >
      <span className={`${line} top-[14px] group-aria-expanded:top-[21px] group-aria-expanded:rotate-45`} />
      <span className={`${line} top-[21px] group-aria-expanded:scale-x-0 group-aria-expanded:opacity-0`} />
      <span className={`${line} top-[28px] group-aria-expanded:top-[21px] group-aria-expanded:-rotate-45`} />
    </button>
  );
}

const panel = {
  hidden: { opacity: 0, y: -12, scale: 0.98 },
  shown: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 380, damping: 30, staggerChildren: 0.05, delayChildren: 0.05 } },
  exit: { opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.15 } },
} as const;
const item = { hidden: { opacity: 0, x: -14 }, shown: { opacity: 1, x: 0 } } as const;

/** Phone menu: a glass panel that drops down under the header, links slide in one after another. */
export function MobileMenu({ open, path, floating, onClose }: { open: boolean; path: string; floating: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            className="fixed inset-0 -z-10 bg-black/45 backdrop-blur-[3px] min-[901px]:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.nav
            key="panel"
            id="mobile-menu"
            variants={panel}
            initial="hidden"
            animate="shown"
            exit="exit"
            className={`absolute right-[3vw] left-[3vw] origin-top ${floating ? "top-[70px]" : "top-[calc(100%+8px)]"} overflow-hidden rounded-[16px] border border-t-2 border-white/14 border-t-brand bg-[rgba(14,14,14,.82)] p-2 shadow-[0_24px_60px_rgba(0,0,0,.6)] [backdrop-filter:blur(20px)_saturate(150%)] min-[901px]:hidden`}
          >
            <ul className="m-0 list-none p-0">
              {NAV_LINKS.map(([href, label], i) => {
                const isActive = isActiveLink(href, path);
                return (
                  <motion.li key={href} variants={item}>
                    <Link
                      href={href}
                      onClick={onClose}
                      aria-current={isActive ? "page" : undefined}
                      className={`group/link flex items-center gap-4 rounded-[12px] px-4 py-[.8rem] no-underline transition-colors ${isActive ? "bg-brand/10 text-brand" : "text-ink active:bg-white/[.06]"}`}
                    >
                      <span className={`font-mono text-[.7rem] tracking-[.1em] ${isActive ? "text-brand" : "text-muted"}`}>{String(i + 1).padStart(2, "0")}</span>
                      <span className="flex-1 text-[1.05rem]">{label}</span>
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2 opacity-50 [stroke-linecap:round] [stroke-linejoin:round]">
                        <path d="M9 6l6 6-6 6" />
                      </svg>
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
            <motion.div variants={item} className="mt-2 grid gap-2 border-t border-white/[.08] px-2 pt-3 pb-1">
              <BookButton onClick={onClose} size="md" className="w-full" />
              <a href={tel(SITE.phone1)} className="flex items-center justify-center gap-2 py-2 text-[.85rem] text-muted no-underline">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-brand stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
                  <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
                </svg>
                {SITE.phone1}
              </a>
            </motion.div>
          </motion.nav>
        </>
      )}
    </AnimatePresence>
  );
}
