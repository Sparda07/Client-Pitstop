"use client";

import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { STEPS } from "../content";

const ROAD = "M10 150 C 140 150 170 50 300 60 S 470 190 580 150 S 760 40 860 70 S 960 120 990 110";
const AT = [0.06, 0.37, 0.66, 0.95]; // where each step's pin sits along the road (0–1)

/**
 * "How it works": a road across the section. Scrolling draws a yellow line along it,
 * and each step's pin drops in when the line reaches it.
 */
export function HowItWorks() {
  const section = useRef<HTMLElement>(null);
  const road = useRef<SVGPathElement>(null);
  const [pins, setPins] = useState<{ x: number; y: number }[]>([]);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start 75%", "center 50%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  // Place the pins on the road itself (in % of the drawing's 1000×200 box).
  useEffect(() => {
    const p = road.current;
    if (!p) return;
    const len = p.getTotalLength();
    setPins(AT.map((t) => p.getPointAtLength(len * t)).map((pt) => ({ x: pt.x / 10, y: pt.y / 2 })));
  }, []);

  return (
    <section ref={section} aria-labelledby="how-title" className="relative overflow-hidden border-y border-line bg-panel px-[max(5vw,calc((100vw_-_1180px)/2))] py-24 max-[560px]:py-16">
      <div className="mb-10 max-w-[560px]">
        <p className="text-[.8rem] font-medium tracking-[.14em] text-brand uppercase">Simple as that</p>
        <h2 id="how-title" className="mt-2 text-[clamp(1.7rem,3.5vw,2.4rem)] tracking-[.03em] uppercase">
          How it works
        </h2>
      </div>

      {/* road with pins (wide screens) */}
      <div className="relative mb-6 aspect-[5/1] max-[760px]:hidden">
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <path ref={road} d={ROAD} fill="none" stroke="#2a2a2a" strokeWidth="18" strokeLinecap="round" />
          <path d={ROAD} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="2" strokeDasharray="10 14" />
          <motion.path d={ROAD} fill="none" stroke="#fdbe0a" strokeWidth="4" strokeLinecap="round" style={{ pathLength: progress }} />
        </svg>
        {pins.map((pt, i) => (
          <Pin key={i} n={i + 1} x={pt.x} y={pt.y} progress={progress} at={AT[i]} />
        ))}
      </div>

      <ol className="m-0 grid list-none grid-cols-4 gap-5 p-0 max-[760px]:grid-cols-1 max-[760px]:gap-0">
        {STEPS.map((s, i) => (
          <Step key={s.title} n={i + 1} title={s.title} text={s.text} progress={progress} at={AT[i]} last={i === STEPS.length - 1} />
        ))}
      </ol>
    </section>
  );
}

function Pin({ n, x, y, progress, at }: { n: number; x: number; y: number; progress: MotionValue<number>; at: number }) {
  const scale = useTransform(progress, [at - 0.04, at], [0, 1], { clamp: true });
  return (
    <motion.div style={{ left: `${x}%`, top: `${y}%`, scale }} className="absolute -translate-x-1/2 -translate-y-full">
      <div className="relative grid h-12 w-12 place-items-center rounded-full rounded-br-none bg-brand text-[1.1rem] font-bold text-black shadow-[0_10px_24px_-6px_rgba(253,190,10,.7)] [transform:rotate(45deg)]">
        <span className="[transform:rotate(-45deg)]">{n}</span>
      </div>
    </motion.div>
  );
}

function Step({ n, title, text, progress, at, last }: { n: number; title: string; text: string; progress: MotionValue<number>; at: number; last: boolean }) {
  const opacity = useTransform(progress, [at - 0.06, at], [0.35, 1], { clamp: true });
  return (
    <motion.li style={{ opacity }} className="relative max-[760px]:flex max-[760px]:gap-5 max-[760px]:pb-8">
      {/* on phones: number + line down the left */}
      <div className="hidden shrink-0 flex-col items-center min-[761px]:hidden max-[760px]:flex">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-brand font-bold text-black">{n}</span>
        {!last ? <span className="mt-2 w-[2px] flex-1 bg-gradient-to-b from-brand to-transparent" /> : null}
      </div>
      <div className="rounded-[18px] border border-line bg-page p-5 max-[760px]:flex-1">
        <p className="text-[.75rem] tracking-[.12em] text-brand uppercase max-[760px]:hidden">Step {n}</p>
        <h3 className="mt-1 text-[1.15rem] font-normal">{title}</h3>
        <p className="mt-1 text-[.9rem] text-muted">{text}</p>
      </div>
    </motion.li>
  );
}
