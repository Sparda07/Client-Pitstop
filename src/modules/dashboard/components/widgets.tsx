"use client";

import { animate, motion, useReducedMotion, type Variants } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/admin/icons";

/** Cards fade up one after another. */
export const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.2, 0.8, 0.2, 1] } },
};
export const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };

/** Dashboard card with an optional title row. */
export function Card({ title, icon, action, children, className = "" }: { title?: string; icon?: IconName; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <motion.section
      variants={item}
      className={`relative min-w-0 rounded-[18px] border border-line bg-panel p-5 transition-colors duration-300 hover:border-white/[.12] max-[560px]:p-4 ${className}`}
    >
      {title ? (
        <header className="mb-4 flex items-center gap-2">
          {icon ? (
            <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-brand/10 text-brand">
              <Icon name={icon} className="h-[17px] w-[17px]" />
            </span>
          ) : null}
          <h2 className="mr-auto text-[.98rem] font-semibold">{title}</h2>
          {action}
        </header>
      ) : null}
      {children}
    </motion.section>
  );
}

/** Small link-style button in a card header. */
export function HeadLink({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} className="cursor-pointer rounded-[8px] border-0 bg-transparent px-2 py-1 font-sans text-[.8rem] text-muted transition-colors hover:bg-white/[.05] hover:text-brand">
      {children} →
    </button>
  );
}

/** Grey shimmering block shown while loading. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-[12px] bg-white/[.06] ${className}`} />;
}

/** Counts up to `value` (straight to it when the visitor prefers less motion). */
export function CountUp({ value, format }: { value: number; format: (n: number) => string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  const last = useRef(reduce ? value : 0);
  useEffect(() => {
    if (reduce) return setShown(value);
    const c = animate(last.current, value, { duration: 0.7, ease: [0.2, 0.8, 0.2, 1], onUpdate: (v) => setShown(Math.round(v)) });
    last.current = value;
    return () => c.stop();
  }, [value, reduce]);
  return <>{format(shown)}</>;
}

/** Tiny trend line that draws itself in. */
export function Sparkline({ values, color }: { values: number[]; color: string }) {
  const id = useId().replace(/:/g, "");
  if (values.length < 2 || values.every((v) => v === 0)) return <div className="h-10" />;
  const max = Math.max(...values), min = Math.min(0, ...values);
  const x = (i: number) => (i / (values.length - 1)) * 100;
  const y = (v: number) => 36 - ((v - min) / (max - min || 1)) * 32;
  const line = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(" ");
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-10 w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity=".28" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d={`${line} L100,40 L0,40 Z`} fill={`url(#${id})`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.3 }} />
      <motion.path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
    </svg>
  );
}

/** "▲ 12%" / "▼ 8%" against the previous period; nothing when there is nothing to compare with. */
export function Delta({ value, prev }: { value: number; prev: number | null }) {
  if (prev === null || prev === 0) return null;
  const pct = Math.round(((value - prev) / Math.abs(prev)) * 100);
  const up = pct >= 0;
  return (
    <span
      title="Compared with the period before"
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-[.1rem] text-[.72rem] font-semibold ${up ? "bg-success/15 text-success" : "bg-danger/15 text-[#ff6b6b]"}`}
    >
      {up ? "▲" : "▼"} {Math.abs(pct)}%
    </span>
  );
}

/** Plain sentence for an empty list. */
export function Empty({ children }: { children: ReactNode }) {
  return <p className="py-6 text-center text-[.88rem] text-muted">{children}</p>;
}
