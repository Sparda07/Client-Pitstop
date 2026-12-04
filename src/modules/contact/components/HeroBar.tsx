"use client";

import { btn } from "@/components/site/styles";
import { wa } from "@/lib/format";

/** Quick "Book now" bar in the hero: opens WhatsApp with the bike and service filled in. */
export function HeroBar({ services }: { services: string[] }) {
  return (
    <form
      className="flex flex-wrap items-end gap-[.8rem] border border-line bg-[rgba(20,20,20,.9)] p-4"
      onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget));
        window.open(wa(`Service booking request\nBike: ${f.bike}\nService: ${f.service}`), "_blank");
      }}
    >
      <label className="min-w-[140px] flex-1 text-[.75rem] text-muted">
        Service
        <select name="service">
          {services.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <label className="min-w-[140px] flex-1 text-[.75rem] text-muted">
        Your bike
        <input name="bike" placeholder="e.g. Yamaha R15" required />
      </label>
      <button className={btn} type="submit">
        Book now
      </button>
    </form>
  );
}
