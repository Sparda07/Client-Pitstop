"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { btn, formMsg } from "@/components/site/styles";
import { SITE } from "@/config/site";
import { sendForm } from "../formsubmit";

/** "Contact us" form: emailed to the shop. */
export function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<ReactNode>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setMsg(null);
    try {
      await sendForm(form);
      form.reset();
      setMsg(<>Thank you! Your message was sent. We will reply soon.</>);
    } catch {
      setMsg(
        <>
          Message could not be sent. Please <a href={"mailto:" + SITE.email}>email us directly</a> or call {SITE.phone1}.
        </>,
      );
    }
    setBusy(false);
  }

  return (
    <form className="grid gap-4" onSubmit={submit}>
      <input type="hidden" name="_subject" value="New message from PitStop 1216 website" />
      <input type="hidden" name="_captcha" value="false" />
      <input type="text" name="_honey" style={{ display: "none" }} tabIndex={-1} autoComplete="off" />
      <label>
        Your name <input name="name" required />
      </label>
      <label>
        Phone number <input name="phone" type="tel" required />
      </label>
      <label>
        Email (optional) <input name="email" type="email" />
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
