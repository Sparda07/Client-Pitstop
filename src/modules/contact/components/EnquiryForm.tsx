"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type FormEvent } from "react";
import { btn, formMsg } from "@/components/site/styles";
import { SITE } from "@/config/site";
import { postForm } from "../post";

/**
 * Message form that emails the shop (and a copy to the sender) through /api/contact.
 * `topic` says what it is about, e.g. "Used bike: Yamaha R15 V3"; empty = general message.
 */
export function EnquiryForm({
  topic = "",
  placeholder = "Your message",
  defaultMessage = "",
  submitLabel = "Send message",
  compact = false,
}: {
  topic?: string;
  placeholder?: string;
  defaultMessage?: string;
  submitLabel?: string;
  compact?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setError("");
    try {
      await postForm("/api/contact", form, { topic });
      form.reset();
      setSent(true);
    } catch (err) {
      setError(err instanceof Error && err.message !== "Not sent" && err.message !== "Failed to fetch" ? err.message : `Could not send your message. Please call ${SITE.phone1}.`);
    }
    setBusy(false);
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {sent ? (
        <motion.div key="sent" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-[16px] border border-brand/40 bg-brand/10 p-5" role="status">
          <p className="text-[1.05rem] text-ink">Thanks – your message is on its way.</p>
          <p className="mt-1 text-[.9rem] text-soft">We sent a copy to your email and will reply there soon.</p>
          <button type="button" onClick={() => setSent(false)} className="mt-3 cursor-pointer border-0 bg-transparent p-0 font-sans text-[.9rem] text-brand underline">
            Send another message
          </button>
        </motion.div>
      ) : (
        <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid gap-4" onSubmit={submit}>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: "none" }} />
          <div className={`grid gap-4 ${compact ? "" : "grid-cols-2 max-[560px]:grid-cols-1"}`}>
            <label>
              Your name
              <input name="name" autoComplete="name" required />
            </label>
            <label>
              Email
              <input name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
            </label>
          </div>
          {!compact ? (
            <label>
              Phone (optional)
              <input name="phone" type="tel" autoComplete="tel" />
            </label>
          ) : null}
          <label>
            Message
            <textarea name="message" rows={compact ? 3 : 4} required placeholder={placeholder} defaultValue={defaultMessage} />
          </label>
          <button className={`${btn} justify-self-start`} type="submit" disabled={busy}>
            {busy ? "Sending…" : submitLabel}
          </button>
          {error ? (
            <p role="alert" className={formMsg + " text-[#ff6b6b]"}>
              {error}
            </p>
          ) : null}
        </motion.form>
      )}
    </AnimatePresence>
  );
}
