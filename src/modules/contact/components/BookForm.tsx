"use client";

import { useState, type FormEvent } from "react";
import { DatePicker } from "@/components/DatePicker";
import { btn, formMsg } from "@/components/site/styles";
import { SITE } from "@/config/site";
import { todayDhaka } from "@/lib/dates";
import { postForm } from "../post";

/** Fields in this form sit on the grey section, so inputs and selects get a black background. */
const dark = "bg-page";

/** "Book a service" form: emailed to the shop, with a confirmation to the customer. */
/** `defaultService` pre-selects a service (e.g. from the "Book" button on a service card). */
export function BookForm({ services, defaultService = "" }: { services: string[]; defaultService?: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setMessage("");
    try {
      await postForm("/api/bookings", form);
      form.reset();
      setMessage("Thanks! Your booking request was sent – check your email for a copy. We’ll contact you to confirm.");
    } catch (err) {
      setMessage(err instanceof Error && err.message !== "Not sent" && err.message !== "Failed to fetch" ? err.message : `Could not send your request. Please call ${SITE.phone1} to book.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="m-auto grid max-w-[520px] gap-4" onSubmit={submit}>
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
