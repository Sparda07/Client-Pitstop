"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Reveal } from "@/components/site/motion/Reveal";
import { BANNERS, PROMOS, type Banner } from "@/config/site";

const AUTOPLAY_MS = 5500;
const EASE = [0.2, 0.8, 0.2, 1] as const;
/** Slides come in from the side they were asked for (dir 1 = next, -1 = previous). */
const SLIDE = {
  enter: (d: number) => ({ x: d > 0 ? "100%" : "-100%", opacity: 0.4 }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => ({ x: d > 0 ? "-30%" : "30%", opacity: 0 }),
};

/**
 * Marketing area of the home page: a sliding banner (auto-plays, swipe or use the arrows/dots)
 * and two promo tiles next to it. Content comes from BANNERS and PROMOS in config/site.ts.
 */
export function MarketingBanners() {
  return (
    <section className="px-[max(5vw,calc((100vw_-_1180px)/2))] py-20 max-[560px]:py-14" aria-label="Offers and updates">
      <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[.8rem] font-medium tracking-[.14em] text-brand uppercase">What&apos;s on</p>
          <h2 className="mt-2 text-[clamp(1.7rem,3.5vw,2.4rem)] tracking-[.03em] uppercase">Offers &amp; updates</h2>
        </div>
      </Reveal>
      <div className="grid grid-cols-[2fr_1fr] gap-5 max-[900px]:grid-cols-1">
        <Reveal>
          <BannerSlider items={BANNERS} />
        </Reveal>
        <div className="grid gap-5 max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
          {PROMOS.map((p, i) => (
            <Reveal key={p.title} delay={0.1 + i * 0.1} className="h-full">
              <PromoTile p={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function BannerSlider({ items }: { items: Banner[] }) {
  const [[index, dir], setState] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);
  const go = useCallback((d: number) => setState(([i]) => [(i + d + items.length) % items.length, d]), [items.length]);

  useEffect(() => {
    if (paused || items.length < 2) return;
    const t = setTimeout(() => go(1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, paused, go, items.length]);

  if (!items.length) return null;
  const b = items[index];

  return (
    <div
      className="group relative h-[440px] overflow-hidden rounded-[22px] border border-line bg-raised max-[560px]:h-[400px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <AnimatePresence initial={false} custom={dir}>
        <motion.div
          key={index}
          custom={dir}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
          variants={SLIDE}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.7, ease: EASE }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={(_, info) => {
            if (info.offset.x < -60) go(1);
            else if (info.offset.x > 60) go(-1);
          }}
        >
          <motion.img
            src={b.img}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: AUTOPLAY_MS / 1000 + 1, ease: "linear" }}
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.88)_0%,rgba(0,0,0,.55)_50%,rgba(0,0,0,.1)_100%)] max-[560px]:bg-[linear-gradient(0deg,rgba(0,0,0,.92)_25%,rgba(0,0,0,.2)_100%)]" />
          <div className="relative flex h-full max-w-[520px] flex-col justify-end gap-4 p-10 max-[560px]:p-6">
            {b.tag ? (
              <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="w-fit rounded-full bg-brand px-3 py-1 text-[.72rem] font-semibold tracking-[.1em] text-black uppercase">
                {b.tag}
              </motion.span>
            ) : null}
            <motion.h3 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28, duration: 0.6, ease: EASE }} className="text-[clamp(1.8rem,4vw,2.8rem)] font-light text-white">
              {b.title}
            </motion.h3>
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.36, duration: 0.6, ease: EASE }} className="text-soft">
              {b.text}
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.44, duration: 0.6, ease: EASE }}>
              <Link href={b.href} draggable={false} className="inline-flex items-center gap-2 rounded-[10px] bg-brand px-5 py-3 font-medium text-black no-underline transition-transform hover:-translate-y-px">
                {b.cta} <span aria-hidden="true">→</span>
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {items.length > 1 && (
        <>
          <div className="absolute right-6 bottom-6 z-10 flex gap-2 max-[560px]:hidden">
            <SlideArrow dir={-1} onClick={() => go(-1)} />
            <SlideArrow dir={1} onClick={() => go(1)} />
          </div>
          <div className="absolute top-6 right-6 z-10 flex gap-2" role="tablist" aria-label="Choose banner">
            {items.map((it, i) => (
              <button
                key={it.title}
                role="tab"
                aria-selected={i === index}
                aria-label={it.title}
                onClick={() => setState([i, i > index ? 1 : -1])}
                className={`relative h-1.5 cursor-pointer overflow-hidden rounded-full border-0 p-0 transition-[width] duration-300 ${i === index ? "w-10 bg-white/25" : "w-4 bg-white/35 hover:bg-white/60"}`}
              >
                {i === index && (
                  <motion.span
                    key={index + String(paused)}
                    className="absolute inset-y-0 left-0 bg-brand"
                    initial={{ width: "0%" }}
                    animate={{ width: paused ? "0%" : "100%" }}
                    transition={{ duration: paused ? 0 : AUTOPLAY_MS / 1000, ease: "linear" }}
                  />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function SlideArrow({ dir, onClick }: { dir: 1 | -1; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={dir > 0 ? "Next banner" : "Previous banner"}
      className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition-colors hover:border-brand hover:bg-brand hover:text-black"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className={`h-5 w-5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round] ${dir < 0 ? "rotate-180" : ""}`}>
        <path d="M9 6l6 6-6 6" />
      </svg>
    </button>
  );
}

function PromoTile({ p }: { p: Banner }) {
  return (
    <Link href={p.href} className="group relative flex h-full min-h-[210px] overflow-hidden rounded-[22px] border border-line bg-raised no-underline transition-colors hover:border-brand/60">
      <img src={p.img} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.08]" />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.92)_15%,rgba(0,0,0,.25)_100%)]" />
      <div className="relative mt-auto flex w-full items-end justify-between gap-4 p-6">
        <div>
          {p.tag ? <p className="text-[.72rem] font-semibold tracking-[.12em] text-brand uppercase">{p.tag}</p> : null}
          <h3 className="mt-1 text-[1.3rem] font-normal text-white">{p.title}</h3>
          <p className="text-[.9rem] text-soft">{p.text}</p>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-black transition-transform duration-300 group-hover:translate-x-1 group-hover:-rotate-45" aria-hidden="true">
          →
        </span>
      </div>
    </Link>
  );
}
