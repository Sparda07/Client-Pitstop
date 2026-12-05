"use client";

import { motion } from "motion/react";
import { Icon } from "@/components/admin/icons";
import { formatLong } from "@/lib/calendar";
import { formatDateTime } from "@/lib/dates";
import { BOOKING_STATUS_LABEL, type BookingStatus } from "../status";
import type { Booking } from "../types";

export const BOOKING_TONE: Record<BookingStatus, string> = {
  new: "bg-brand/15 text-brand",
  confirmed: "bg-[#4aa3ff]/15 text-[#7cbcff]",
  done: "bg-success/15 text-success",
  cancelled: "bg-danger/15 text-[#ff6b6b]",
};

const btn = "cursor-pointer rounded-[10px] border px-3.5 py-[.45rem] font-sans text-[.82rem] font-medium transition-colors disabled:cursor-wait disabled:opacity-60";

/** One service booking with its contact details and the next status steps. */
export function BookingCard({ b, busy, onStatus }: { b: Booking; busy: boolean; onStatus: (b: Booking, s: BookingStatus) => void }) {
  const closed = b.status === "done" || b.status === "cancelled";
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
      transition={{ type: "spring", stiffness: 420, damping: 36 }}
      className={`grid min-w-0 content-start gap-3 rounded-[18px] border border-line bg-panel p-5 transition-colors hover:border-white/[.12] max-[560px]:p-4 ${closed ? "opacity-75" : ""}`}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[1.02rem] font-semibold">{b.service || "Service"}</p>
          <p className="truncate text-[.85rem] text-soft">{b.bike || "Bike not given"}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-[.2rem] text-[.74rem] font-semibold ${BOOKING_TONE[b.status]}`}>{BOOKING_STATUS_LABEL[b.status]}</span>
      </header>

      <div className="flex items-center gap-2 rounded-[12px] bg-raised px-3 py-2 text-[.86rem]">
        <Icon name="bookings" className="h-[17px] w-[17px] text-brand" />
        <span>{b.date ? formatLong(b.date) : "Any day"}</span>
      </div>

      <div className="grid gap-1 text-[.86rem] text-soft">
        <p className="m-0 font-medium text-ink">{b.name}</p>
        <a href={`tel:${b.phone}`} className="w-fit text-brand no-underline hover:underline">
          {b.phone}
        </a>
        {b.email ? (
          <a href={`mailto:${b.email}`} className="w-fit truncate text-brand no-underline hover:underline">
            {b.email}
          </a>
        ) : (
          <span className="text-muted">No email – call to confirm</span>
        )}
      </div>

      {b.details ? <p className="m-0 rounded-[12px] border border-line px-3 py-2 text-[.85rem] whitespace-pre-line text-soft">{b.details}</p> : null}

      <footer className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <small className="basis-full text-[.75rem] text-muted">Received {formatDateTime(b.created_at)}</small>
        {b.status === "new" ? (
          <button disabled={busy} onClick={() => onStatus(b, "confirmed")} className={`${btn} border-brand bg-brand text-black hover:bg-brand/90`}>
            Confirm
          </button>
        ) : null}
        {b.status === "confirmed" ? (
          <button disabled={busy} onClick={() => onStatus(b, "done")} className={`${btn} border-success/60 bg-transparent text-success hover:bg-success/10`}>
            Mark done
          </button>
        ) : null}
        {!closed ? (
          <button disabled={busy} onClick={() => onStatus(b, "cancelled")} className={`${btn} border-line bg-transparent text-soft hover:border-danger hover:text-[#ff6b6b]`}>
            Cancel
          </button>
        ) : (
          <button disabled={busy} onClick={() => onStatus(b, "new")} className={`${btn} border-line bg-transparent text-soft hover:border-brand hover:text-brand`}>
            Reopen
          </button>
        )}
      </footer>
    </motion.article>
  );
}
