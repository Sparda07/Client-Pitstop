"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { BookButton } from "@/components/site/header/BookButton";
import { SERVICES } from "@/config/site";
import { servicesStats } from "../content";

const EASE = [0.2, 0.8, 0.2, 1] as const;

/**
 * Services page top: headline with a hand-drawn yellow underline, a fan of service photos
 * that drifts on its own, and a yellow facts bar that slides up underneath.
 */
export function ServicesHero() {
  const stats = servicesStats();
  const photos = SERVICES.map((s) => s.img).slice(0, 3);
  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_20%,rgba(253,190,10,.12),transparent_55%)]" />
      <div className="grid grid-cols-[1.1fr_1fr] items-center gap-12 px-[max(5vw,calc((100vw_-_1180px)/2))] pt-14 pb-24 max-[900px]:grid-cols-1 max-[900px]:pb-16">
        <div className="flex flex-col gap-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[.8rem] text-muted">
            <Link href="/" className="no-underline hover:text-brand">
              Home
            </Link>
            <span className="text-brand">/</span>
            <span className="text-ink">Services</span>
          </nav>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="text-[clamp(2.6rem,6vw,4.4rem)] leading-[1.02]"
          >
            Everything your bike{" "}
            <span className="relative inline-block text-brand">
              needs
              <svg aria-hidden="true" viewBox="0 0 220 24" className="absolute -bottom-3 left-0 h-4 w-full overflow-visible">
                <motion.path
                  d="M4 16C40 6 90 4 130 8S200 18 216 10"
                  fill="none"
                  stroke="#fdbe0a"
                  strokeWidth="5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, delay: 0.5, ease: "easeInOut" }}
                />
              </svg>
            </span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2, ease: EASE }} className="max-w-[46ch] text-[1.1rem] text-soft">
            From a regular service to repairs, upgrades and a fresh wash – our mechanics look after your bike with care and clear prices.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.35, ease: EASE }} className="flex flex-wrap gap-3">
            <BookButton size="lg" label="Book a service" />
            <button
              type="button"
              onClick={() => document.getElementById("faq-title")?.scrollIntoView({ behavior: "smooth", block: "start" })}
              className="inline-flex cursor-pointer items-center rounded-[10px] border border-white/15 bg-transparent px-6 py-[.9rem] font-sans text-[1rem] font-medium text-ink transition-colors hover:border-brand hover:text-brand"
            >
              Ask a question
            </button>
          </motion.div>
        </div>

        {/* fan of service photos */}
        <div className="relative mx-auto aspect-[5/4] w-full max-w-[480px]">
          <div aria-hidden="true" className="absolute inset-[10%] rounded-full bg-brand/20 blur-[80px]" />
          {photos.map((src, i) => (
            <motion.div
              key={src}
              initial={{ opacity: 0, y: 40, rotate: 0 }}
              animate={{ opacity: 1, y: 0, rotate: [-8, 4, -2][i] }}
              transition={{ duration: 0.9, delay: 0.25 + i * 0.12, ease: EASE }}
              className={`absolute overflow-hidden rounded-[22px] border border-white/10 shadow-[0_30px_60px_-25px_rgba(0,0,0,.9)] ${
                ["top-[6%] left-0 w-[58%]", "top-0 right-0 w-[52%]", "bottom-0 left-[22%] w-[56%]"][i]
              }`}
            >
              <div className="animate-[floaty_7s_ease-in-out_infinite] motion-reduce:animate-none" style={{ animationDelay: `${i * 1.2}s` }}>
                <img src={src} alt="" className="aspect-[4/3] w-full object-cover" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* yellow facts bar */}
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
        className="bg-brand text-black"
      >
        <dl className="m-0 grid grid-cols-4 px-[max(5vw,calc((100vw_-_1180px)/2))] max-[760px]:grid-cols-2">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + i * 0.1 }}
              className="flex flex-col gap-0.5 border-black/10 py-6 pr-4 [&:not(:first-child)]:border-l [&:not(:first-child)]:pl-6 max-[760px]:[&:nth-child(3)]:border-l-0 max-[760px]:[&:nth-child(3)]:pl-0"
            >
              <dd className="m-0 text-[clamp(1.6rem,3vw,2.2rem)] leading-none font-semibold">{s.value}</dd>
              <dt className="text-[.85rem] font-medium">{s.label}</dt>
              {s.sub ? <span className="text-[.78rem] text-black/70">{s.sub}</span> : null}
            </motion.div>
          ))}
        </dl>
      </motion.div>
    </section>
  );
}
