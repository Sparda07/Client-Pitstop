"use client";

import { motion } from "motion/react";
import { Icon } from "@/components/admin/icons";
import { ROLE_LABEL, type Me } from "@/modules/staff/types";
import { SECTIONS, type SectionKey } from "../sections";

export type Badges = Partial<Record<SectionKey, { n: number; tone: "danger" | "warn" | "brand" }>>;

const TONE = { danger: "bg-danger text-white", warn: "bg-warn text-black", brand: "bg-brand text-black" };
const SLIDE = { type: "spring", stiffness: 420, damping: 36 } as const;

interface Props {
  section: SectionKey;
  /** the sections this person may open */
  sections: readonly (typeof SECTIONS)[number][];
  go: (key: SectionKey) => void;
  badges: Badges;
  me: Me;
  onLogout: () => void;
  collapsed?: boolean;
  onToggle?: () => void;
  /** inside the phone drawer: always full width, no collapse button */
  drawer?: boolean;
}

/** Left menu: logo, sections with live counts, and the user / log out at the bottom. */
export function Sidebar({ section, sections, go, badges, me, onLogout, collapsed = false, onToggle, drawer = false }: Props) {
  const slim = collapsed && !drawer;
  return (
    <nav aria-label="Admin" className={`flex h-full flex-col gap-1 border-r border-line bg-[#0a0a0a] py-4 ${slim ? "w-[76px] px-3" : "w-[248px] px-4"} transition-[width] duration-300`}>
      <div className={`mb-5 flex items-center ${slim ? "justify-center" : "gap-2 px-2"}`}>
        {slim ? (
          <span className="grid h-10 w-10 place-items-center rounded-[12px] bg-brand text-[.8rem] font-black text-black">PS</span>
        ) : (
          <>
            <img src="/logo.png" alt="PitStop 1216" className="h-[24px]" />
            <span className="rounded-full border border-brand/25 bg-brand/10 px-2 py-[.1rem] text-[.62rem] font-semibold tracking-[.08em] text-brand uppercase">Admin</span>
          </>
        )}
      </div>

      <ul className="m-0 grid list-none gap-1 p-0">
        {sections.map((s) => {
          const active = s.key === section;
          const b = badges[s.key];
          return (
            <li key={s.key}>
              <a
                href={s.path}
                title={slim ? s.label : undefined}
                aria-current={active ? "page" : undefined}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                  e.preventDefault();
                  go(s.key);
                }}
                className={`relative flex items-center gap-3 rounded-[12px] py-[.62rem] no-underline transition-colors ${slim ? "justify-center px-0" : "px-3"} ${
                  active ? "text-brand" : "text-[#a8a8a8] hover:bg-white/[.05] hover:text-ink"
                }`}
              >
                {active && (
                  <motion.span layoutId={drawer ? "nav-active-drawer" : "nav-active"} transition={SLIDE} aria-hidden="true" className="absolute inset-0 rounded-[12px] border border-brand/25 bg-brand/[.09]">
                    <span className="absolute top-2 bottom-2 -left-[1px] w-[3px] rounded-full bg-brand shadow-[0_0_12px_2px_rgba(253,190,10,.45)]" />
                  </motion.span>
                )}
                <Icon name={s.icon} className="relative h-[19px] w-[19px]" />
                {!slim && <span className="relative flex-1 text-[.92rem] font-medium">{s.label}</span>}
                {b && b.n > 0 ? (
                  <span className={`relative grid ${slim ? "absolute top-1 right-1" : ""}`}>
                    {b.tone === "danger" && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-danger/50" />}
                    <span className={`relative min-w-[1.35rem] rounded-full px-[.4rem] text-center text-[.7rem] leading-[1.35rem] font-semibold ${TONE[b.tone]}`}>{b.n}</span>
                  </span>
                ) : null}
              </a>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto grid gap-1 border-t border-line pt-3">
        <a href="/" target="_blank" title="View website" className={`flex items-center gap-3 rounded-[12px] py-[.55rem] text-[.88rem] text-[#a8a8a8] no-underline hover:bg-white/[.05] hover:text-ink ${slim ? "justify-center" : "px-3"}`}>
          <Icon name="external" className="h-[18px] w-[18px]" />
          {!slim && "View website"}
        </a>
        <div className={`flex items-center gap-2 rounded-[12px] py-2 ${slim ? "flex-col" : "px-2"}`}>
          <button
            type="button"
            onClick={() => go("profile")}
            title="My profile"
            className={`flex min-w-0 cursor-pointer items-center gap-2 rounded-[10px] border-0 bg-transparent p-0 text-left font-sans ${slim ? "" : "flex-1"}`}
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-[.8rem] font-bold text-black uppercase">{me.name.slice(0, 1)}</span>
            {!slim && (
              <span className="grid min-w-0 flex-1 leading-[1.25]">
                <span className="truncate text-[.88rem] text-ink">{me.name}</span>
                <span className={`text-[.7rem] font-medium ${me.role === "super" ? "text-brand" : "text-muted"}`}>{ROLE_LABEL[me.role]}</span>
              </span>
            )}
          </button>
          <button
            onClick={onLogout}
            aria-label="Log out"
            title="Log out"
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-[10px] border border-line bg-transparent text-muted transition-colors hover:border-danger hover:bg-danger/10 hover:text-danger"
          >
            <Icon name="logout" />
          </button>
        </div>
        {!drawer && onToggle ? (
          <button
            onClick={onToggle}
            aria-label={collapsed ? "Expand menu" : "Collapse menu"}
            className={`flex cursor-pointer items-center gap-3 rounded-[12px] border-0 bg-transparent py-[.5rem] font-sans text-[.82rem] text-muted hover:bg-white/[.05] hover:text-ink ${slim ? "justify-center" : "px-3"}`}
          >
            <Icon name="collapse" className={`h-[17px] w-[17px] transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`} />
            {!slim && "Collapse"}
          </button>
        ) : null}
      </div>
    </nav>
  );
}
