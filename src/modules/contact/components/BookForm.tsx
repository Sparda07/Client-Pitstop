"use client";

import { motion } from "motion/react";
import { useState, type FormEvent } from "react";
import { DatePicker } from "@/components/DatePicker";
import { btn, formMsg } from "@/components/site/styles";
import { SuccessBurst } from "@/components/site/SuccessBurst";
import { SITE } from "@/config/site";
import { formatDay, todayDhaka } from "@/lib/dates";
import { postForm } from "../post";

/** Fields in this form sit on the grey section, so inputs and selects get a black background. */
const dark = "bg-page";

/** "Book a service" form: emailed to the shop, with a confirmation to the customer. */
/** `defaultService` pre-selects a service (e.g. from the "Book" button on a service card). */
export function BookForm({ services, defaultService = "" }: { services: string[]; defaultService?: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  /** set after a booking was sent: shows the "sent" screen instead of the form */
  const [done, setDone] = useState<{ name: string; service: string; date: string; email: string } | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setMessage("");
    try {
      const d = new FormData(form);
      await postForm("/api/bookings", form);
      setDone({ name: String(d.get("name") || "").trim().split(/\s+/)[0], service: String(d.get("service") || ""), date: String(d.get("date") || ""), email: String(d.get("email") || "").trim() });
      form.reset();
    } catch (err) {
      setMessage(err instanceof Error && err.message !== "Not sent" && err.message !== "Failed to fetch" ? err.message : `Could not send your request. Please call ${SITE.phone1} to book.`);
    } finally {
      setBusy(false);
    }
  }

  if (done)
    return (
      <div role="status" className="m-auto grid max-w-[520px] justify-items-center gap-3 text-center">
        <SuccessBurst />
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.45 }} className="grid justify-items-center gap-3">
          <h3 className="text-[1.7rem]">Booking request sent{done.name ? `, ${done.name}` : ""}!</h3>
          <div className="flex flex-wrap justify-center gap-2 text-[.88rem]">
            {done.service ? <span className="rounded-full border border-brand/40 bg-brand/10 px-3 py-1 text-ink">{done.service}</span> : null}
            <span className="rounded-full border border-white/15 px-3 py-1 text-soft">{done.date ? formatDay(done.date) : "Any day"}</span>
          </div>
          <p className="max-w-[42ch] text-soft">
            We&apos;ll call you to confirm the time.
            {done.email ? (
              <>
                {" "}A copy was sent to <b className="text-ink [overflow-wrap:anywhere]">{done.email}</b>.
              </>
            ) : null}
          </p>
          <button type="button" className={`${btn} mt-2`} onClick={() => setDone(null)}>
            Book another service
          </button>
        </motion.div>
      </div>
    );

  return (
    <form className="m-auto grid max-w-[520px] animate-[fade_.3s] gap-4" onSubmit={submit}>
      {/* Spam honeypot: leave this field empty */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: "none" }} />
      <label>
        Your name
        <input name="name" autoComplete="name" required className={dark} />
      </label>
      <label>
        Phone number
        <input name="phone" type="tel" autoComplete="tel" required className={dark} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required placeholder="We send your confirmation here" className={dark} />
      </label>
      <label>
        Bike make &amp; model
        <input name="bike" placeholder="e.g. Yamaha R15" required className={dark} />
      </label>
      <label>
        Service
        <select name="service" required defaultValue={services.includes(defaultService) ? defaultService : ""} className={dark}>
          <option value="" disabled>
            Choose a service
          </option>
          {services.map((service) => (
            <option key={service} value={service}>
              {service}
            </option>
          ))}
        </select>
      </label>
      <label>
        Preferred date
        <DatePicker name="date" min={todayDhaka()} closedDays={SITE.closedDays} placeholder="Any day – or pick one" className={dark} />
      </label>
      <label>
        Additional details (optional)
        <textarea name="details" rows={3} />
      </label>
      <button className={`${btn} justify-self-start`} type="submit" disabled={busy}>
        {busy ? "Sending…" : "Send booking request"}
      </button>
      <p id="formMsg" role="status" aria-live="polite" className={formMsg}>
        {message}
      </p>
    </form>
  );
}
