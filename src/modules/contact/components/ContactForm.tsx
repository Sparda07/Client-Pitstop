"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type FormEvent, type ReactNode } from "react";
import { SITE } from "@/config/site";
import { postForm } from "../post";

const EASE = [0.2, 0.8, 0.2, 1] as const;
const MAX_MESSAGE = 3000;
/** [value sent as the message topic, chip label]; "" = a general question */
const TOPICS: [string, string][] = [
  ["", "General question"],
  ["Service & repair", "Service & repair"],
  ["Parts & accessories", "Parts & accessories"],
  ["Used bikes", "Used bikes"],
];

const ICON: Record<string, ReactNode> = {
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </>
  ),
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  chat: <path d="M4 5h16v11H9l-5 4z" />,
};

const box =
  "peer w-full rounded-[14px] border border-white/10 bg-white/[.03] pt-[1.55rem] pb-[.55rem] pr-4 pl-11 font-sans text-[1rem] font-light text-ink transition-[border-color,background-color,box-shadow] duration-200 placeholder:text-transparent focus:border-brand/70 focus:bg-white/[.05] focus:shadow-[0_0_0_4px_rgba(253,190,10,.12)] focus:outline-none user-invalid:border-danger/70";
const floatLabel =
  "pointer-events-none absolute top-[.6rem] left-11 block text-[.72rem] font-medium text-muted transition-all duration-200 peer-placeholder-shown:top-[1.05rem] peer-placeholder-shown:text-[.98rem] peer-placeholder-shown:font-light peer-focus:top-[.6rem] peer-focus:text-[.72rem] peer-focus:font-medium peer-focus:text-brand";

/** Text field with an icon and a label that floats up while typing. */
function Field({ id, label, icon, ...input }: { id: string; label: string; icon: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="group relative">
      <input id={id} name={id} placeholder=" " className={box} {...input} />
      <label htmlFor={id} className={floatLabel}>
        {label}
      </label>
      <Glyph name={icon} className="top-[1.15rem]" />
    </div>
  );
}

function Glyph({ name, className }: { name: string; className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`pointer-events-none absolute left-4 h-[18px] w-[18px] fill-none stroke-muted stroke-[1.8] transition-colors [stroke-linecap:round] [stroke-linejoin:round] group-focus-within:stroke-brand ${className}`}
    >
      {ICON[name]}
    </svg>
  );
}

/** "Contact us" form: emailed to the shop, with a copy to the sender. */
export function ContactForm() {
  const [topic, setTopic] = useState("");
  const [length, setLength] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ReactNode>(null);
  const [sent, setSent] = useState<{ name: string; email: string } | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setError(null);
    try {
      await postForm("/api/contact", form);
      setSent({ name: String(data.get("name") || "").trim().split(/\s+/)[0], email: String(data.get("email") || "").trim() });
      form.reset();
      setLength(0);
      setTopic("");
    } catch (err) {
      setError(
        err instanceof Error && err.message !== "Not sent" && err.message !== "Failed to fetch" ? (
          err.message
        ) : (
          <>
            Your message could not be sent. Please{" "}
            <a href={"mailto:" + SITE.email} className="underline">
              email us directly
            </a>{" "}
            or call {SITE.phone1}.
          </>
        ),
      );
    }
    setBusy(false);
  }

  return (
    <div className="relative overflow-hidden rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,#171717,#101010)] p-8 shadow-[0_40px_80px_-40px_rgba(0,0,0,.9)] max-[560px]:p-5">
      <div aria-hidden="true" className="pointer-events-none absolute -top-28 -right-28 h-64 w-64 rounded-full bg-brand/15 blur-[80px]" />
      <div aria-hidden="true" className="absolute inset-x-8 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(253,190,10,.6),transparent)]" />

      <AnimatePresence mode="wait" initial={false}>
        {sent ? (
          <motion.div
            key="sent"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35, ease: EASE }}
            role="status"
            className="relative flex min-h-[460px] flex-col items-center justify-center gap-4 text-center"
          >
            <span className="grid h-20 w-20 place-items-center rounded-full bg-brand/15 shadow-[0_0_0_10px_rgba(253,190,10,.06)]">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-10 w-10 fill-none stroke-brand stroke-[2.4] [stroke-linecap:round] [stroke-linejoin:round]">
                <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.2 }} />
              </svg>
            </span>
            <h3 className="text-[1.7rem]">Message sent</h3>
            <p className="max-w-[36ch] text-soft">
              Thanks{sent.name ? `, ${sent.name}` : ""}! We&apos;ll reply to <span className="text-ink">{sent.email}</span>.
            </p>
            <button
              type="button"
              onClick={() => setSent(null)}
              className="mt-2 cursor-pointer rounded-[12px] border border-white/15 bg-transparent px-5 py-2.5 font-sans text-[.92rem] font-medium text-ink transition-colors hover:border-brand hover:text-brand"
            >
              Send another message
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onSubmit={submit}
            className="relative grid gap-4"
          >
            <input type="text" name="website" style={{ display: "none" }} tabIndex={-1} autoComplete="off" />
            <input type="hidden" name="topic" value={topic} />

            <div className="mb-1">
              <h3 className="text-[1.6rem]">Send us a message</h3>
              <p className="mt-1 text-[.9rem] text-muted">Fields with * are required.</p>
            </div>

            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-2 text-[.8rem] font-medium text-soft">What is it about?</legend>
              <div className="flex flex-wrap gap-2">
                {TOPICS.map(([value, label]) => {
                  const on = topic === value;
                  return (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setTopic(value)}
                      className={`relative cursor-pointer rounded-full border px-3.5 py-1.5 font-sans text-[.85rem] font-medium transition-colors ${
                        on ? "border-transparent text-black" : "border-white/12 bg-transparent text-soft hover:border-white/25 hover:text-ink"
                      }`}
                    >
                      {on ? <motion.span layoutId="contact-topic" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="absolute inset-0 rounded-full bg-brand" /> : null}
                      <span className="relative">{label}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid grid-cols-2 gap-4 max-[640px]:grid-cols-1">
              <Field id="name" label="Your name *" icon="user" autoComplete="name" maxLength={80} required />
              <Field id="email" label="Email *" icon="mail" type="email" autoComplete="email" required />
            </div>
            <Field id="phone" label="Phone number (optional)" icon="phone" type="tel" autoComplete="tel" maxLength={30} />

            <div className="group relative">
              <textarea
                id="message"
                name="message"
                rows={5}
                placeholder=" "
                required
                maxLength={MAX_MESSAGE}
                onChange={(e) => setLength(e.target.value.length)}
                className={`${box} resize-y pb-7`}
              />
              <label htmlFor="message" className={floatLabel}>
                Message *
              </label>
              <Glyph name="chat" className="top-[1.15rem]" />
              <span aria-hidden="true" className="pointer-events-none absolute right-4 bottom-2.5 text-[.72rem] text-muted">
                {length}/{MAX_MESSAGE}
              </span>
            </div>

            <AnimatePresence>
              {error ? (
                <motion.p
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden rounded-[12px] border border-danger/40 bg-danger/10 px-4 py-3 text-[.9rem] text-[#ff8a8a]"
                >
                  {error}
                </motion.p>
              ) : null}
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="submit"
                disabled={busy}
                className="group/send inline-flex cursor-pointer items-center gap-2.5 rounded-[12px] border-0 bg-brand px-7 py-3.5 font-sans text-[1rem] font-semibold text-black shadow-[0_12px_30px_-12px_rgba(253,190,10,.7)] transition-[transform,filter] hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-wait disabled:opacity-80"
              >
                {busy ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                    Sending…
                  </>
                ) : (
                  <>
                    Send message
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-[2.2] transition-transform [stroke-linecap:round] [stroke-linejoin:round] group-hover/send:translate-x-1 group-hover/send:-translate-y-0.5">
                      <path d="M4 12L20 4l-6 16-3-7z" />
                    </svg>
                  </>
                )}
              </button>
              <span className="text-[.82rem] text-muted">We&apos;ll reply to your email.</span>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
