"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { addDays, formatLong, isoDate, monthGrid, MONTHS, parts, weekday, weekdayHeads, WEEKDAYS } from "@/lib/calendar";
import { todayDhaka } from "@/lib/dates";

interface Props {
  /** form field name; the value is sent as "YYYY-MM-DD" ("" when empty) */
  name?: string;
  /** controlled value ("YYYY-MM-DD" or "") – give it together with onChange */
  value?: string;
  onChange?: (iso: string) => void;
  /** starting value when not controlled; the form's reset() goes back to it */
  defaultValue?: string;
  /** earliest / latest day that can be picked ("YYYY-MM-DD") */
  min?: string;
  max?: string;
  /** weekdays that cannot be picked, 0 = Sunday … 6 = Saturday (e.g. the days the shop is closed) */
  closedDays?: number[];
  required?: boolean;
  placeholder?: string;
  /** "site" = public site look, "admin" = admin look */
  variant?: "site" | "admin";
  /** extra classes for the field (e.g. a different background) */
  className?: string;
}

const FIELD = {
  site: "rounded-[2px] px-[.7rem] py-[.7rem] font-sans text-[1rem] font-light",
  admin: "rounded-[6px] px-[.8rem] py-[.65rem] [font:inherit]",
};

/**
 * Date field that opens a calendar. Works with the keyboard too:
 * arrows move a day/week, Page Up/Down a month, Enter picks, Esc closes.
 */
export function DatePicker({
  name, value, onChange, defaultValue = "", min, max, closedDays = [], required, placeholder = "Choose a date", variant = "site", className = "",
}: Props) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const today = todayDhaka();
  const [focus, setFocus] = useState(current || today);
  const [view, setView] = useState<[number, number]>(() => parts(current || today).slice(0, 2) as [number, number]);
  const [dir, setDir] = useState(0);

  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const hidden = useRef<HTMLInputElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const id = useId();

  const blocked = (iso: string) => (!!min && iso < min) || (!!max && iso > max) || closedDays.includes(weekday(iso));

  function pick(iso: string) {
    if (iso && blocked(iso)) return;
    if (value === undefined) setInner(iso);
    onChange?.(iso);
    setOpen(false);
    trigger.current?.focus();
  }

  function show(month: [number, number]) {
    setDir(month[0] * 12 + month[1] > view[0] * 12 + view[1] ? 1 : -1);
    setView(month);
  }

  function moveFocus(iso: string) {
    setFocus(iso);
    const [y, m] = parts(iso);
    if (y !== view[0] || m !== view[1]) show([y, m]);
  }

  function openCalendar() {
    const start = current || (min && today < min ? min : today);
    setFocus(start);
    setView(parts(start).slice(0, 2) as [number, number]);
    setDir(0);
    const r = trigger.current?.getBoundingClientRect();
    // line it up with the field's right edge when it would run off the screen
    setAlignRight(!!r && r.left + 318 > window.innerWidth);
    setOpen(true);
  }

  // close when clicking outside
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => root.current && !root.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [open]);

  // form.reset() puts the starting value back
  useEffect(() => {
    const form = hidden.current?.form;
    if (!form || value !== undefined) return;
    const reset = () => setInner(defaultValue);
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [defaultValue, value]);

  // scroll so the whole calendar is on screen (also inside the admin's scrolling panels)
  useEffect(() => {
    if (open) pop.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [open]);

  // keep keyboard focus on the highlighted day
  useLayoutEffect(() => {
    if (open) grid.current?.querySelector<HTMLButtonElement>(`[data-iso="${focus}"]`)?.focus({ preventScroll: true });
  }, [open, focus, view]);

  function onGridKey(e: KeyboardEvent) {
    const [y, m, d] = parts(focus);
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(focus, -1),
      ArrowRight: () => addDays(focus, 1),
      ArrowUp: () => addDays(focus, -7),
      ArrowDown: () => addDays(focus, 7),
      PageUp: () => isoDate(y, m - 1, Math.min(d, 28)),
      PageDown: () => isoDate(y, m + 1, Math.min(d, 28)),
      Home: () => isoDate(y, m, 1),
      End: () => isoDate(y, m + 1, 0),
    };
    if (moves[e.key]) {
      e.preventDefault();
      moveFocus(moves[e.key]());
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    }
  }

  const cells = monthGrid(view[0], view[1]);
  const closedText = closedDays.length ? `Closed on ${closedDays.map((d) => WEEKDAYS[d]).join(" & ")}` : "";
  const canToday = !blocked(today);

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => (open ? setOpen(false) : openCalendar())}
        onKeyDown={(e) => e.key === "ArrowDown" && !open && (e.preventDefault(), openCalendar())}
        className={`flex w-full cursor-pointer items-center justify-between gap-3 border text-left text-ink transition-colors ${open ? "border-brand" : "border-line hover:border-white/25"} ${/bg-/.test(className) ? "" : "bg-raised"} ${FIELD[variant]} ${className}`}
      >
        <span className={current ? "" : "text-muted"}>{current ? formatLong(current) : placeholder}</span>
        <CalendarIcon className={`shrink-0 transition-colors ${open ? "text-brand" : "text-muted"}`} />
      </button>
      {/* carries the value in the form and lets the browser ask for it when required */}
      <input
        ref={hidden}
        name={name}
        value={current}
        required={required}
        onChange={() => {}}
        onInvalid={() => !open && openCalendar()}
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-4 h-px w-px border-0 p-0 opacity-0"
      />

      <AnimatePresence>
        {open && (
          <motion.div
            ref={pop}
            id={id}
            role="dialog"
            aria-label="Choose a date"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            // a click inside must not reach the surrounding <label> (that would toggle the field)
            onClick={(e) => e.preventDefault()}
            className={`absolute z-50 w-[310px] ${alignRight ? "right-0" : "left-0"} max-w-[calc(100vw-2rem)] rounded-[16px] border border-line bg-panel p-3 font-sans font-normal text-ink shadow-[0_24px_60px_-12px_rgba(0,0,0,.85)] top-full mt-2 origin-top scroll-mb-4`}
          >
            <div className="mb-2 flex items-center justify-between">
              <NavButton label="Previous month" onClick={() => show([view[1] === 0 ? view[0] - 1 : view[0], (view[1] + 11) % 12])}>
                ‹
              </NavButton>
              <p className="text-[.95rem] font-medium" aria-live="polite">
                {MONTHS[view[1]]} {view[0]}
              </p>
              <NavButton label="Next month" onClick={() => show([view[1] === 11 ? view[0] + 1 : view[0], (view[1] + 1) % 12])}>
                ›
              </NavButton>
            </div>

            <div className="grid grid-cols-7 text-center text-[.7rem] tracking-[.06em] text-muted uppercase" aria-hidden="true">
              {weekdayHeads().map((d) => (
                <span key={d} className={`py-1 ${closedDays.includes(WEEKDAYS.indexOf(d)) ? "opacity-50" : ""}`}>
                  {d.slice(0, 2)}
                </span>
              ))}
            </div>

            <div className="overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                <motion.div
                  key={view.join("-")}
                  ref={grid}
                  role="grid"
                  onKeyDown={onGridKey}
                  custom={dir}
                  initial={{ x: dir * 40, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: dir * -40, opacity: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="grid grid-cols-7 gap-1"
                >
                  {cells.map((c) => {
                    const off = blocked(c.iso);
                    const sel = c.iso === current;
                    const isToday = c.iso === today;
                    return (
                      <button
                        key={c.iso}
                        type="button"
                        data-iso={c.iso}
                        tabIndex={c.iso === focus ? 0 : -1}
                        aria-selected={sel}
                        aria-disabled={off}
                        aria-label={formatLong(c.iso) + (off ? " (not available)" : "")}
                        onClick={() => pick(c.iso)}
                        className={`h-9 rounded-[10px] border-0 font-sans text-[.9rem] transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
                          sel
                            ? "bg-brand font-medium text-black"
                            : off
                              ? "cursor-not-allowed bg-transparent text-white/20 line-through"
                              : `cursor-pointer bg-transparent hover:bg-white/10 ${c.inMonth ? "text-ink" : "text-muted/60"} ${isToday ? "font-medium text-brand ring-1 ring-brand/60 ring-inset" : ""}`
                        }`}
                      >
                        {c.day}
                      </button>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3 text-[.8rem]">
              <span className="text-muted">{closedText}</span>
              <span className="flex gap-2">
                {!required && current ? (
                  <button type="button" onClick={() => pick("")} className="cursor-pointer rounded-[8px] border border-line bg-transparent px-3 py-1.5 font-sans text-[.8rem] text-soft hover:border-white/30">
                    Clear
                  </button>
                ) : null}
                {canToday ? (
                  <button type="button" onClick={() => pick(today)} className="cursor-pointer rounded-[8px] border-0 bg-brand/15 px-3 py-1.5 font-sans text-[.8rem] font-medium text-brand hover:bg-brand/25">
                    Today
                  </button>
                ) : null}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-line bg-transparent font-sans text-[1.2rem] leading-none text-ink transition-colors hover:border-brand hover:text-brand"
    >
      {children}
    </button>
  );
}

function CalendarIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={className} aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}
