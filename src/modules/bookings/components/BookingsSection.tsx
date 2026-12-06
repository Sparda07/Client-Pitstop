"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type Dispatch, type SetStateAction } from "react";
import { useDebounced } from "@/lib/useDebounced";
import { Icon } from "@/components/admin/icons";
import { api, errorText, type Toast } from "@/modules/admin/api-client";
import { BOOKING_STATUSES, BOOKING_STATUS_LABEL, type BookingStatus } from "../status";
import type { Booking } from "../types";
import { BookingCard } from "./BookingCard";

interface Props {
  bookings: Booking[];
  setBookings: Dispatch<SetStateAction<Booking[]>>;
  toast: Toast;
}

const chip = "flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-[.42rem] font-sans text-[.84rem] font-medium transition-colors";

/** Service bookings from the website: filter, search and move them through new → confirmed → done. */
export function BookingsSection({ bookings, setBookings, toast }: Props) {
  const [filter, setFilter] = useState<BookingStatus | "all">("all");
  const [term, setTerm] = useState("");
  const [busy, setBusy] = useState<number | null>(null);

  const count = (s: BookingStatus | "all") => (s === "all" ? bookings.length : bookings.filter((b) => b.status === s).length);
  const q = useDebounced(term).trim().toLowerCase();
  const list = bookings.filter(
    (b) => (filter === "all" || b.status === filter) && (!q || [b.name, b.phone, b.bike, b.service, b.email].join(" ").toLowerCase().includes(q)),
  );

  async function change(b: Booking, status: BookingStatus) {
    if (status === "cancelled" && !confirm(`Cancel the booking from ${b.name}?`)) return;
    setBusy(b.id);
    // Show the new status at once; put the old one back if saving fails.
    setBookings((all) => all.map((x) => (x.id === b.id ? { ...x, status } : x)));
    try {
      const saved = await api<Booking>("/bookings/" + b.id, { method: "PUT", body: { status } });
      setBookings((all) => all.map((x) => (x.id === b.id ? saved : x)));
      toast(
        status === "confirmed"
          ? b.email
            ? "Booking confirmed – the customer was emailed"
            : "Booking confirmed – no email given, please call the customer"
          : `Booking marked ${BOOKING_STATUS_LABEL[status].toLowerCase()}`,
      );
    } catch (e) {
      setBookings((all) => all.map((x) => (x.id === b.id ? b : x)));
      toast(errorText(e), true);
    }
    setBusy(null);
  }

  return (
    <section className="grid gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-[240px] flex-1 max-[560px]:min-w-full sm:max-w-[360px]">
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search name, phone, bike or service…"
            aria-label="Search bookings"
            className="w-full rounded-[12px] border border-line bg-panel py-[.6rem] pr-3 pl-9 text-ink"
          />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
          {(["all", ...BOOKING_STATUSES] as const).map((s) => (
            <button
              key={s}
              aria-pressed={filter === s}
              onClick={() => setFilter(s)}
              className={`${chip} ${filter === s ? "border-brand bg-brand text-black" : "border-line bg-panel text-soft hover:border-white/25 hover:text-ink"}`}
            >
              {s === "all" ? "All" : BOOKING_STATUS_LABEL[s]}
              <small className={`rounded-full px-1.5 text-[.72rem] ${filter === s ? "bg-black/15" : "bg-white/[.06]"}`}>{count(s)}</small>
            </button>
          ))}
        </div>
      </div>

      {list.length ? (
        <motion.div layout className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4 max-[560px]:grid-cols-1">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((b) => (
              <BookingCard key={b.id} b={b} busy={busy === b.id} onStatus={change} />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="grid place-items-center gap-2 rounded-[18px] border border-dashed border-line px-6 py-14 text-center">
          <Icon name="bookings" className="h-8 w-8 text-muted" />
          <p className="m-0 text-ink">{bookings.length ? "No bookings match." : "No bookings yet."}</p>
          <p className="m-0 max-w-[360px] text-[.85rem] text-muted">
            {bookings.length ? "Try another status or search." : "When a customer books a service on the website it shows up here, and you get an email too."}
          </p>
        </div>
      )}
    </section>
  );
}
