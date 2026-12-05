"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { btn, formMsg } from "@/components/site/styles";
import { SITE } from "@/config/site";
import { postForm } from "../post";

/** "Contact us" form: emailed to the shop, with a copy to the sender. */
export function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<ReactNode>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setMsg(null);
    try {
      await postForm("/api/contact", form);
      form.reset();
      setMsg(<>Thank you! Your message was sent – we emailed you a copy and will reply soon.</>);
    } catch (err) {
      setMsg(
        err instanceof Error && err.message !== "Not sent" && err.message !== "Failed to fetch" ? (
          err.message
        ) : (
          <>
            Message could not be sent. Please <a href={"mailto:" + SITE.email}>email us directly</a> or call {SITE.phone1}.
          </>
        ),
      );
    }
    setBusy(false);
  }

  return (
    <form className="grid gap-4" onSubmit={submit}>
      <input type="text" name="website" style={{ display: "none" }} tabIndex={-1} autoComplete="off" />
      <label>
        Your name <input name="name" required />
      </label>
      <label>
        Email <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Phone number (optional) <input name="phone" type="tel" autoComplete="tel" />
      </label>
      <label>
        Message <textarea name="message" rows={4} required></textarea>
      </label>
      <button className={`${btn} justify-self-start`} type="submit" disabled={busy}>
        {busy ? "Sending…" : "Send message"}
      </button>
      <p id="formMsg" role="status" className={formMsg}>
        {msg}
      </p>
    </form>
  );
}
