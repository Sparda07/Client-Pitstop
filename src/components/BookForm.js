"use client";

import { useState } from "react";
import { SITE } from "@/lib/site";

export default function BookForm({ services }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(e) {
    e.preventDefault();

    const form = e.currentTarget;
    setBusy(true);
    setMessage("");

    try {
      const response = await fetch(
        "https://formsubmit.co/ajax/" + SITE.formEmail,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(Object.fromEntries(new FormData(form))),
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false || result.success === "false") {
        throw new Error("Booking could not be sent.");
      }

      form.reset();
      setMessage("Thanks! Your booking request was sent. We’ll contact you to confirm.");
    } catch {
      setMessage(
        `Could not send your request. Please call ${SITE.phone1} to book.`
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form center" onSubmit={submit}>
      <input
        type="hidden"
        name="_subject"
        value="New service booking from PitStop 1216 website"
      />
      <input type="hidden" name="_captcha" value="false" />

      {/* Spam honeypot: leave this field empty */}
      <input
        type="text"
        name="_honey"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ display: "none" }}
      />

      <label>
        Your name
        <input name="name" autoComplete="name" required />
      </label>

      <label>
        Phone number
        <input name="phone" type="tel" autoComplete="tel" required />
      </label>

      <label>
        Bike make &amp; model
        <input name="bike" placeholder="e.g. Yamaha R15" required />
      </label>

      <label>
        Service
        <select name="service" required defaultValue="">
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
        <input type="date" name="date" />
      </label>

      <label>
        Additional details (optional)
        <textarea name="details" rows={3} />
      </label>

      <button className="btn" type="submit" disabled={busy}>
        {busy ? "Sending…" : "Send booking request"}
      </button>

      <p id="formMsg" role="status" aria-live="polite">
        {message}
      </p>
    </form>
  );
}
