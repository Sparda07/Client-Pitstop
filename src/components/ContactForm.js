"use client";
import { useState } from "react";
import { SITE } from "@/lib/site";

// Messages are emailed to SITE.formEmail through formsubmit.co (same as before).
export default function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    setBusy(true); setMsg(null);
    try {
      const res = await fetch("https://formsubmit.co/ajax/" + SITE.formEmail, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await res.json();
      if (!res.ok || data.success === "false" || data.success === false) throw new Error(data.message);
      form.reset();
      setMsg(<>Thank you! Your message was sent. We will reply soon.</>);
    } catch {
      setMsg(<>Message could not be sent. Please <a href={"mailto:" + SITE.email}>email us directly</a> or call {SITE.phone1}.</>);
    }
    setBusy(false);
  }

  return (
    <form className="form" onSubmit={submit}>
      <input type="hidden" name="_subject" value="New message from PitStop 1216 website" />
      <input type="hidden" name="_captcha" value="false" />
      <input type="text" name="_honey" style={{ display: "none" }} tabIndex={-1} autoComplete="off" />
      <label>Your name <input name="name" required /></label>
      <label>Phone number <input name="phone" type="tel" required /></label>
      <label>Email (optional) <input name="email" type="email" /></label>
      <label>Message <textarea name="message" rows={4} required></textarea></label>
      <button className="btn" type="submit" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
      <p id="formMsg" role="status">{msg}</p>
    </form>
  );
}
