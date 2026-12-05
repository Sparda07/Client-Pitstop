"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Reveal } from "@/components/site/motion/Reveal";
import { EnquiryForm } from "@/modules/contact/components/EnquiryForm";
import { servicesFaq } from "../content";

/** "Got a question?": a question box that turns into a short email form, and common questions that open and close. */
export function ServicesFaq() {
  const faq = servicesFaq();
  const [open, setOpen] = useState(0);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  return (
    <section aria-labelledby="faq-title" className="grid grid-cols-[1fr_1.4fr] gap-14 px-[max(5vw,calc((100vw_-_1180px)/2))] py-24 max-[860px]:grid-cols-1 max-[860px]:gap-10 max-[560px]:py-16">
      <Reveal>
        <p className="text-[.8rem] font-medium tracking-[.14em] text-brand uppercase">FAQ</p>
        <h2 id="faq-title" className="mt-2 text-[clamp(1.7rem,3.5vw,2.4rem)] tracking-[.03em] uppercase">
          Got a question?
        </h2>
        <p className="mt-3 max-w-[38ch] text-soft">Maybe it is answered here. If not, type it below and we will answer by email.</p>
        {asking ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-[16px] border border-line bg-panel p-5">
            <EnquiryForm compact topic="Question about a service" defaultMessage={question.trim()} submitLabel="Send question" />
          </motion.div>
        ) : (
        <form
          className="mt-6 flex gap-2 rounded-[14px] border border-line bg-panel p-1.5 focus-within:border-brand/60"
          onSubmit={(e) => {
            e.preventDefault();
            setAsking(true);
          }}
        >
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Type your question…"
            aria-label="Your question"
            required
            className="flex-1 border-0 bg-transparent focus:outline-none"
          />
          <button type="submit" className="cursor-pointer rounded-[10px] border-0 bg-brand px-5 font-sans font-medium text-black transition-transform hover:-translate-y-px">
            Ask
          </button>
        </form>
        )}
      </Reveal>

      <div className="grid content-start gap-3">
        {faq.map((f, i) => {
          const isOpen = open === i;
          return (
            <Reveal key={f.q} delay={i * 0.05}>
              <div className={`overflow-hidden rounded-[16px] border transition-colors ${isOpen ? "border-brand/50 bg-panel" : "border-line bg-page hover:border-white/20"}`}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent px-5 py-4 text-left font-sans text-[1.02rem] text-ink"
                >
                  {f.q}
                  <motion.span animate={{ rotate: isOpen ? 45 : 0 }} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand/15 text-[1.2rem] text-brand" aria-hidden="true">
                    +
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
                      <p className="px-5 pb-5 text-soft">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
