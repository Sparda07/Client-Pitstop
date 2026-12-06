"use client";

import { motion, useMotionTemplate, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import Link from "next/link";
import { useRef, type PointerEvent } from "react";
import { BookButton } from "@/components/site/header/BookButton";
import { TrustIcon } from "@/components/site/TrustIcon";
import { SERVICES, SITE, TRUST } from "@/config/site";
import { taka, tel } from "@/lib/format";
import { EngineCard } from "./EngineCard";

const EASE = [0.2, 0.8, 0.2, 1] as const;
const LINES = [["Motorcycle"], ["Service", "Point"]];

/**
 * Home hero. The headline rises word by word; on the right a service card tilts in 3D with the
 * mouse while a gear ring turns behind it; a running engine and trust chips float around it at different depths.
 */
export function HomeHero() {
  const ref = useRef<HTMLElement>(null);

  // Mouse position over the hero, -0.5 … 0.5, smoothed.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 110, damping: 18 });
  const sy = useSpring(my, { stiffness: 110, damping: 18 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [14, -14]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [-10, 10]);

  // Spotlight that follows the mouse (pixels).
  const px = useMotionValue(-999);
  const py = useMotionValue(-999);
  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${px}px ${py}px, rgba(253,190,10,.13), transparent 65%)`;

  // Scrolling away: the showcase rises faster than the text, the text fades.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const showcaseY = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  function onMove(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
    px.set(e.clientX - r.left);
    py.set(e.clientY - r.top);
  }
  function onLeave() {
    mx.set(0);
    my.set(0);
    px.set(-999);
    py.set(-999);
  }

  const service = SERVICES[0];
  let word = 0;

  return (
    <section
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative isolate flex min-h-[min(92vh,780px)] items-center overflow-hidden px-[max(5vw,calc((100vw_-_1180px)/2))] py-20 max-[900px]:py-14"
    >
      {/* Background: photo, dark fade, faint grid and the mouse spotlight. */}
      <img src="/images/hero.jpg" alt="" aria-hidden="true" className="absolute inset-0 -z-30 h-full w-full object-cover opacity-45" />
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,#000_0%,rgba(0,0,0,.82)_45%,rgba(0,0,0,.35)_100%)] max-[900px]:bg-[linear-gradient(0deg,#000_10%,rgba(0,0,0,.6)_100%)]" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 opacity-[.07] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_70%_50%,#000_20%,transparent_70%)]"
      />
      <motion.div aria-hidden="true" style={{ background: spotlight }} className="absolute inset-0 -z-10" />

      <div className="grid w-full grid-cols-[1.05fr_1fr] items-center gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-14">
        {/* Text */}
        <motion.div style={{ y: textY, opacity: textOpacity }} className="flex flex-col gap-6">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-[.78rem] font-medium tracking-[.08em] text-brand uppercase"
          >
            <span className="relative grid h-2 w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-brand/70" />
              <span className="relative h-2 w-2 rounded-full bg-brand" />
            </span>
            Mirpur, Dhaka
          </motion.span>

          <h1 className="text-[clamp(2.9rem,7.2vw,5.6rem)] leading-[.98]">
            {LINES.map((line, i) => (
              <span key={i} className="block">
                {line.map((w) => {
                  const delay = 0.1 + word++ * 0.09;
                  return (
                    <span key={w} className="mr-[.22em] inline-block overflow-hidden pb-[.08em] align-bottom last:mr-0">
                      <motion.span
                        className={`inline-block ${w === "Point" ? "text-brand" : ""}`}
                        initial={{ y: "110%" }}
                        animate={{ y: "0%" }}
                        transition={{ duration: 0.8, delay, ease: EASE }}
                      >
                        {w}
                      </motion.span>
                    </span>
                  );
                })}
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45, ease: EASE }}
            className="max-w-[44ch] text-[1.1rem] text-soft"
          >
            Repair, upgrade, accessories and detailing for your bike, all in one place.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.58, ease: EASE }}
            className="flex flex-wrap items-center gap-3"
          >
            <BookButton size="lg" label="Book a service" />
            <Link
              href="/products"
              className="group/shop inline-flex items-center gap-2 rounded-[10px] border border-white/15 bg-white/[.03] px-6 py-[.9rem] text-[1rem] font-medium text-ink no-underline backdrop-blur-sm transition-colors hover:border-brand hover:text-brand"
            >
              Shop accessories
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2 transition-transform [stroke-linecap:round] [stroke-linejoin:round] group-hover/shop:translate-x-1">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.75 }}
            className="flex flex-wrap gap-x-5 gap-y-1 text-[.95rem] text-muted [&_a]:no-underline [&_a:hover]:text-brand"
          >
            <a href={tel(SITE.phone1)}>{SITE.phone1}</a>
            <a href={tel(SITE.phone2)}>{SITE.phone2}</a>
          </motion.p>
        </motion.div>

        {/* 3D showcase */}
        <motion.div style={{ y: showcaseY }} className="relative mx-auto w-full max-w-[460px] [perspective:1100px] max-[900px]:max-w-[360px]">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotateY: -18 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: EASE }}
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="relative aspect-[4/5]"
          >
            {/* glow + turning gear ring behind the card */}
            <div aria-hidden="true" className="absolute inset-[8%] -z-10 rounded-full bg-brand/25 blur-[70px]" />
            <GearRing />

            {/* main photo card */}
            <div className="absolute inset-0 overflow-hidden rounded-[26px] border border-white/10 bg-raised shadow-[0_40px_80px_-30px_rgba(0,0,0,.9)] [transform:translateZ(0px)]">
              <img src={service.img} alt={service.name} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(0,0,0,.85))]" />
              <div className="absolute right-5 bottom-5 left-5">
                <p className="text-[.75rem] tracking-[.14em] text-brand uppercase">Most booked</p>
                <p className="mt-1 text-[1.35rem] font-normal text-white">{service.name}</p>
                <p className="text-[.9rem] text-soft">from {taka(service.price)}</p>
              </div>
            </div>

            {/* small accessory card, further forward */}
            <Depth x={sx} y={sy} amount={26} className="absolute -top-6 -right-8 w-[42%] max-[560px]:-right-3 [transform:translateZ(60px)]">
              <div className="animate-[floaty_6s_ease-in-out_infinite] overflow-hidden rounded-[18px] border border-white/15 bg-raised shadow-[0_24px_50px_-20px_rgba(0,0,0,.9)] motion-reduce:animate-none">
                <img src="/images/service-accessories.jpg" alt="Accessories" className="aspect-square w-full object-cover" />
                <p className="bg-black/70 px-3 py-2 text-[.75rem] text-ink">Helmets &amp; riding gear</p>
              </div>
            </Depth>

            {/* running engine, front right */}
            <Depth x={sx} y={sy} amount={20} className="absolute -right-14 -bottom-12 w-[30%] max-[1100px]:-right-8 max-[560px]:-right-2 max-[560px]:-bottom-8 max-[560px]:w-[31%] [transform:translateZ(75px)]">
              <EngineCard />
            </Depth>

            {/* floating trust chips */}
            {TRUST.slice(0, 3).map((t, i) => (
              <Depth
                key={t.t}
                x={sx}
                y={sy}
                amount={14 + i * 10}
                className={`absolute [transform:translateZ(90px)] ${["top-[34%] -left-10 max-[560px]:-left-3", "top-[62%] -left-10 max-[560px]:-left-3", "-top-5 left-[6%]"][i]}`}
              >
                <div
                  style={{ animationDelay: `${i * 0.9}s` }}
                  className="flex animate-[floaty_5s_ease-in-out_infinite] items-center gap-2 rounded-full border border-white/12 bg-[rgba(12,12,12,.85)] py-2 pr-4 pl-2 text-[.82rem] whitespace-nowrap text-ink shadow-[0_14px_30px_-12px_rgba(0,0,0,.9)] backdrop-blur-md motion-reduce:animate-none"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-brand/15 [&_svg]:m-0 [&_svg]:h-4 [&_svg]:w-4">
                    <TrustIcon name={t.icon} />
                  </span>
                  {t.t}
                </div>
              </Depth>
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* scroll hint */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 min-[901px]:block"
      >
        <div className="flex h-9 w-6 justify-center rounded-full border border-white/25 pt-1.5">
          <span className="h-2 w-[3px] animate-[floaty_1.6s_ease-in-out_infinite] rounded-full bg-brand" />
        </div>
      </motion.div>
    </section>
  );
}

/** Moves its content a little with the mouse; a bigger `amount` feels closer. */
function Depth({ x, y, amount, className, children }: { x: MotionValue<number>; y: MotionValue<number>; amount: number; className: string; children: React.ReactNode }) {
  const tx = useTransform(x, [-0.5, 0.5], [-amount, amount]);
  const ty = useTransform(y, [-0.5, 0.5], [-amount, amount]);
  return (
    <motion.div style={{ x: tx, y: ty }} className={className}>
      {children}
    </motion.div>
  );
}

/** Slowly turning gear outline behind the showcase. */
function GearRing() {
  const teeth = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <svg aria-hidden="true" viewBox="0 0 200 200" className="absolute -inset-[16%] -z-10 animate-[spin-slow_40s_linear_infinite] opacity-60 motion-reduce:animate-none">
      <circle cx="100" cy="100" r="78" fill="none" stroke="rgba(253,190,10,.35)" strokeWidth=".8" strokeDasharray="3 5" />
      <circle cx="100" cy="100" r="92" fill="none" stroke="rgba(253,190,10,.18)" strokeWidth=".6" />
      {teeth.map((deg) => (
        <rect key={deg} x="98" y="4" width="4" height="8" rx="1" fill="rgba(253,190,10,.35)" transform={`rotate(${deg} 100 100)`} />
      ))}
    </svg>
  );
}
