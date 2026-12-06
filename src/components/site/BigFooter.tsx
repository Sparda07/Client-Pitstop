"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { SITE } from "@/config/site";
import { tel } from "@/lib/format";

const LINKS: [string, string][] = [
  ["/services", "Services"],
  ["/products", "Products"],
  ["/about", "About us"],
  ["/book", "Book a service"],
];

const head = "mb-2 text-[.75rem] font-semibold tracking-[.16em] text-brand uppercase";
const item = "block w-fit text-[.95rem] text-soft no-underline transition-colors hover:text-brand";

/**
 * Large footer (Contact page): shop details on top and a giant PITSTOP wordmark at the bottom.
 * While it scrolls into view the wordmark rises and its letters fill with the workshop photo.
 */
export function BigFooter() {
  const ref = useRef<HTMLElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end end"] });
  // the wordmark animates over its own way into view, so the effect is seen on any footer height
  const { scrollYProgress: w } = useScroll({ target: word, offset: ["start end", "end end"] });

  const wordY = useTransform(w, [0, 1], still ? ["0%", "0%"] : ["45%", "0%"]);
  // (a function, not a range: motion would hand a range-mapped opacity to the browser's scroll timeline, which mis-times it here)
  const solid = useTransform(w, (v) => (still ? 0 : Math.min(1, Math.max(0, (0.9 - v) / 0.55))));
  const panX = useTransform(w, [0, 1], still ? ["50%", "50%"] : ["15%", "60%"]);
  const infoY = useTransform(p, [0, 0.6], still ? [0, 0] : [60, 0]);
  const infoOpacity = useTransform(p, [0.1, 0.55], still ? [1, 1] : [0, 1]);

  const year = new Date().getFullYear();

  return (
    <footer ref={ref} className="bg-page px-3 pt-3 pb-3 max-[560px]:px-2">
      <div className="relative overflow-hidden rounded-[28px] border border-white/[.06] bg-[#111] max-[560px]:rounded-[20px]">
        {/* soft glow */}
        <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60%] -translate-x-1/2 rounded-full bg-brand/[.07] blur-[100px]" />

        <motion.div style={{ y: infoY, opacity: infoOpacity }} className="relative px-[5vw] pt-20 pb-14 max-[560px]:pt-14">
          {/* call to action */}
          <div className="mx-auto flex max-w-[720px] flex-col items-center gap-5 text-center">
            <p className="text-[.8rem] font-medium tracking-[.2em] text-muted uppercase">So — what does your bike need?</p>
            <h2 className="text-[clamp(1.9rem,4.4vw,3.2rem)] leading-[1.1]">
              A tune-up, a part or a <span className="text-brand">fresh look</span> – we&apos;re one call away.
            </h2>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-[.95rem] font-semibold text-black no-underline shadow-[0_12px_30px_-12px_rgba(253,190,10,.7)] transition-[transform,filter] hover:-translate-y-0.5 hover:brightness-110"
              >
                Book a service <span aria-hidden="true">→</span>
              </Link>
              <a
                href={tel(SITE.phone1)}
                className="inline-flex items-center rounded-full border border-white/15 px-6 py-3 text-[.95rem] font-medium text-ink no-underline transition-colors hover:border-brand hover:text-brand"
              >
                Call {SITE.phone1}
              </a>
            </div>
          </div>

          {/* details */}
          <div className="mx-auto mt-16 grid max-w-[1100px] grid-cols-[1.5fr_1fr_1fr] gap-10 border-t border-white/[.08] pt-10 max-[900px]:grid-cols-2 max-[560px]:grid-cols-1 max-[560px]:gap-8">
            <div className="max-[900px]:col-span-2 max-[560px]:col-span-1">
              <img src="/logo.png" alt={SITE.name} className="mb-4 block h-10" />
              <p className="max-w-[38ch] text-[.95rem] text-soft">{SITE.address}</p>
              {SITE.locationNote && <p className="font-bn text-[.95rem] font-normal text-soft">{SITE.locationNote}</p>}
              <p className="mt-1 text-[.88rem] text-muted">{SITE.hours}</p>
              <a href={SITE.mapLink} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-[.9rem] font-medium text-brand no-underline hover:underline">
                Open in Google Maps ↗
              </a>
            </div>
            <div>
              <p className={head}>Talk to us</p>
              <a className={item} href={tel(SITE.phone1)}>
                {SITE.phone1}
              </a>
              <a className={item} href={tel(SITE.phone2)}>
                {SITE.phone2}
              </a>
              <a className={`${item} break-all`} href={"mailto:" + SITE.email}>
                {SITE.email}
              </a>
            </div>
            <nav aria-label="Footer">
              <p className={head}>Explore</p>
              {LINKS.map(([href, label]) => (
                <Link key={href} href={href} className={item}>
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </motion.div>

        {/* giant wordmark: solid at first, then the photo shows through the letters */}
        <div ref={word} aria-hidden="true" className="relative px-[2.5%] [container-type:inline-size]">
          <motion.div style={{ y: wordY }} className="relative text-[25cqw] leading-[.74] font-black tracking-[-.045em] select-none">
            <motion.span
              style={{ backgroundPositionX: panX }}
              className="block bg-[url(/images/hero.jpg)] [background-size:auto_160%] bg-clip-text bg-center pt-[.06em] text-transparent [-webkit-background-clip:text]"
            >
              PITSTOP
            </motion.span>
            <motion.span style={{ opacity: solid }} className="absolute inset-0 block pt-[.06em] text-[#ececec]">
              PITSTOP
            </motion.span>
          </motion.div>
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-3 px-[2.5%] pt-5 pb-5 text-[.75rem] font-medium tracking-[.08em] text-muted uppercase">
          <p>
            © {year} {SITE.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <span>Mirpur · Dhaka 1216</span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" })}
              className="cursor-pointer border-0 bg-transparent p-0 font-sans text-[.75rem] font-medium tracking-[.08em] text-ink uppercase transition-colors hover:text-brand"
            >
              Back to top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
