"use client";

import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { BookButton } from "@/components/site/header/BookButton";
import { SITE } from "@/config/site";
import { tel } from "@/lib/format";

const EASE = [0.2, 0.8, 0.2, 1] as const;
const CAMERA_EASE = [0.65, 0, 0.2, 1] as const;
const PHOTO = { src: "/images/hero.jpg", w: 2048, h: 768 };
const LINES = [["Motorcycle"], ["Service", "Point"]];
const SEEN_KEY = "hero-intro-seen";

/** Parts of the engine photo (as a share of its width/height) the visitor can explore. */
const SPOTS = [
  { x: 0.585, y: 0.1, title: "Engine tune-up", text: "Top end, valves, fuel and cooling", service: "Bike service & repair", below: true },
  { x: 0.415, y: 0.5, title: "Clutch & gearbox", text: "Plates, springs, cables and gears", service: "Bike service & repair", below: false },
  { x: 0.63, y: 0.53, title: "Upgrades", text: "Performance parts, fitted the right way", service: "Modification & upgrade", below: false },
] as const;
const START = SPOTS[0]; // the camera starts on the cooling fins
const REST = SPOTS[1]; // the light rests on the clutch

/** Where the photo sits: scaled to cover, with the engine placed beside the text (or above it on phones). */
interface Frame {
  W: number;
  H: number;
  w: number;
  h: number;
  left: number;
  top: number;
  phone: boolean;
}
function frameFor(W: number, H: number): Frame {
  const phone = W < 900;
  const h = phone ? Math.max(H * 0.62, (W / PHOTO.w) * PHOTO.h) : Math.max(H, (W / PHOTO.w) * PHOTO.h);
  const w = (h / PHOTO.h) * PHOTO.w;
  const focus = phone ? 0.5 : W < 1100 ? 0.78 : 0.72; // where on screen the middle of the engine goes
  const left = Math.min(0, Math.max(W - w, W * focus - 0.52 * w));
  return { W, H, w, h, left, top: phone ? 0 : (H - h) / 2, phone };
}
const onScreen = (f: Frame, s: { x: number; y: number }) => ({ x: f.left + s.x * f.w, y: f.top + s.y * f.h });

/**
 * Home hero, shot like a film: it opens in the dark on the engine's cooling fins while a light sweeps
 * across them, then the camera pulls back to the whole engine and the headline rises in. After that the
 * mouse is a workshop torch, the photo leans with it, and glowing points on the engine show what we fix.
 */
export function HomeHero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [frame, setFrame] = useState<Frame | null>(null);
  const [ready, setReady] = useState(false); // intro finished: torch and spots are live
  const [textDelay, setTextDelay] = useState(1.5);
  const [open, setOpen] = useState<number | null>(null);

  // camera
  const camScale = useMotionValue(1);
  const camX = useMotionValue(0);
  const camY = useMotionValue(0);
  const camRotate = useMotionValue(0);
  const blackout = useMotionValue(1);
  const sweep = useMotionValue(-120); // light streak position, % of width

  // torch (pixels inside the hero) and the lean of the photo (-0.5 … 0.5)
  const lx = useMotionValue(-999);
  const ly = useMotionValue(-999);
  const tx = useSpring(lx, { stiffness: 90, damping: 20 });
  const ty = useSpring(ly, { stiffness: 90, damping: 20 });
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const leanX = useTransform(useSpring(mx, { stiffness: 80, damping: 18 }), [-0.5, 0.5], [16, -16]);
  const leanY = useTransform(useSpring(my, { stiffness: 80, damping: 18 }), [-0.5, 0.5], [10, -10]);
  const torch = useMotionTemplate`radial-gradient(circle at ${tx}px ${ty}px, rgba(0,0,0,0) 0px, rgba(0,0,0,.18) 150px, rgba(0,0,0,.8) 420px)`;
  const warm = useMotionTemplate`radial-gradient(circle at ${tx}px ${ty}px, rgba(253,190,10,.55), rgba(253,150,10,.14) 200px, transparent 360px)`;
  const streak = useMotionTemplate`linear-gradient(100deg, transparent ${sweep}%, rgba(255,214,120,.55) calc(${sweep}% + 9%), transparent calc(${sweep}% + 18%))`;

  // scrolling away: the camera pushes in a little and the text lifts and fades
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const pushIn = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  // measure the hero and place the photo
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setFrame(frameFor(el.offsetWidth, el.offsetHeight))); // padding included
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // the intro, once the photo has a place
  const started = useRef(false);
  useEffect(() => {
    if (!frame || started.current) return;
    started.current = true;
    const rest = onScreen(frame, REST);
    const finish = () => {
      setReady(true);
      sessionStorage.setItem(SEEN_KEY, "1");
    };
    if (reduce) {
      blackout.set(0);
      lx.set(rest.x);
      ly.set(rest.y);
      setTextDelay(0);
      finish();
      return;
    }
    const seen = sessionStorage.getItem(SEEN_KEY) === "1";
    const fins = onScreen(frame, START);
    // start: fins in the middle of the screen, very close, slightly tilted
    const zoom = seen ? 1.35 : 3.1;
    camScale.set(zoom);
    camX.set((frame.W / 2 - fins.x) * (seen ? 0.3 : 1));
    // keep the photo's top edge (tilted) above the screen while zoomed in
    const finsTarget = Math.min(frame.H / 2, zoom * START.y * frame.h - 110);
    camY.set((finsTarget - fins.y) * (seen ? 0.3 : 1));
    camRotate.set(seen ? -1.5 : -6);
    // transform-origin is the fins, so the zoom keeps them where the camera points
    const pull = { duration: seen ? 1.1 : 2.3, delay: seen ? 0 : 0.75, ease: CAMERA_EASE };
    const anims = [
      animate(blackout, 0, { duration: seen ? 0.4 : 0.9, ease: "easeOut" }),
      animate(camScale, 1, pull),
      animate(camX, 0, pull),
      animate(camY, 0, pull),
      animate(camRotate, 0, pull),
    ];
    if (seen) {
      lx.jump(rest.x);
      ly.jump(rest.y);
      setTextDelay(0.25);
    } else {
      // the light first crosses the fins, then settles on the clutch as the camera pulls back
      lx.jump(frame.W * 0.3);
      ly.jump(frame.H * 0.5);
      anims.push(animate(sweep, 120, { duration: 1.5, delay: 0.15, ease: "easeInOut" }));
      anims.push(animate(lx, [frame.W * 0.3, frame.W * 0.7, rest.x], { duration: 2.6, times: [0, 0.35, 1], ease: "easeInOut" }));
      anims.push(animate(ly, [frame.H * 0.5, frame.H * 0.45, rest.y], { duration: 2.6, times: [0, 0.35, 1], ease: "easeInOut" }));
      setTextDelay(1.55);
    }
    const t = setTimeout(finish, seen ? 900 : 2700);
    return () => {
      clearTimeout(t);
      anims.forEach((a) => a.stop());
    };
  }, [frame, reduce, blackout, camScale, camX, camY, camRotate, sweep, lx, ly]);

  // phones and tablets: with no mouse, the torch drifts between the engine parts on its own
  useEffect(() => {
    if (!ready || !frame || reduce || matchMedia("(hover: hover)").matches) return;
    let i = 1;
    const t = setInterval(() => {
      i = (i + 1) % SPOTS.length;
      const p = onScreen(frame, SPOTS[i]);
      if (p.x > 0 && p.x < frame.W && p.y < (frame.phone ? frame.h : frame.H)) {
        lx.set(p.x);
        ly.set(p.y);
      }
    }, 3200);
    return () => clearInterval(t);
  }, [ready, frame, reduce, lx, ly]);

  function onMove(e: PointerEvent<HTMLElement>) {
    if (!ready || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    lx.set(e.clientX - r.left);
    ly.set(e.clientY - r.top);
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }
  function onLeave() {
    if (!ready || !frame) return;
    const rest = onScreen(frame, REST);
    lx.set(rest.x);
    ly.set(rest.y);
    mx.set(0);
    my.set(0);
    setOpen(null);
  }

  /** A spot is shown only where it is on screen and not under the text. */
  const visible = (s: (typeof SPOTS)[number]) => {
    if (!frame) return false;
    const p = onScreen(frame, s);
    return frame.phone ? p.x > 24 && p.x < frame.W - 24 && p.y > 40 && p.y < frame.h * 0.9 : p.x > frame.W * 0.5 && p.x < frame.W - 60;
  };

  const cam = { frame: frame!, pushIn, leanX, leanY, camX, camY, camScale, camRotate };

  let word = 0;
  const rise = (i: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay: textDelay + i * 0.12, ease: EASE },
  });

  return (
    <section
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative isolate flex min-h-[min(92vh,800px)] items-center overflow-hidden bg-black px-[max(5vw,calc((100vw_-_1180px)/2))] py-20 max-[900px]:min-h-[min(100svh,860px)] max-[900px]:items-end max-[900px]:pb-14"
    >
      {/* the photo, moved by the camera, the mouse lean and the scroll */}
      {frame ? (
        <Camera {...cam} className="-z-30">
          <img src={PHOTO.src} alt="" className="h-full w-full select-none" draggable={false} />
          {/* light streak across the fins during the intro */}
          <motion.div style={{ background: streak }} className="absolute inset-0 mix-blend-screen" />
        </Camera>
      ) : null}

      {/* the torch: dark everywhere except around the light, plus its warm colour */}
      <motion.div aria-hidden="true" style={{ background: torch }} className="pointer-events-none absolute inset-0 -z-20" />
      <motion.div aria-hidden="true" style={{ background: warm }} className="pointer-events-none absolute inset-0 -z-20 mix-blend-soft-light" />
      {/* keeps the text readable */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(90deg,#000_0%,rgba(0,0,0,.86)_32%,rgba(0,0,0,.25)_58%,transparent_75%)] max-[900px]:bg-[linear-gradient(0deg,#000_38%,rgba(0,0,0,.7)_55%,transparent_75%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-20 h-40 bg-[linear-gradient(0deg,#000,transparent)]" />
      <motion.div aria-hidden="true" style={{ opacity: blackout }} className="pointer-events-none absolute inset-0 -z-10 bg-black" />

      {/* engine parts to explore: same camera as the photo, but above the torch's darkness */}
      {frame && ready ? (
        <Camera {...cam} className="z-0">
          {SPOTS.map((sp, i) =>
            visible(sp) ? (
              <Spot
                key={sp.title}
                spot={sp}
                index={i}
                open={open === i}
                onOpen={(on) => {
                  setOpen(on ? i : null);
                  if (on) {
                    const p = onScreen(frame, sp);
                    lx.set(p.x);
                    ly.set(p.y);
                  }
                }}
              />
            ) : null,
          )}
        </Camera>
      ) : null}

      {/* glowing horizon under the engine once it is revealed */}
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={ready ? { scaleX: 1, opacity: 1 } : {}}
        transition={{ duration: 1.2, ease: EASE }}
        className="pointer-events-none absolute right-0 bottom-0 left-0 -z-10 h-px origin-center bg-[linear-gradient(90deg,transparent,rgba(253,190,10,.8)_50%,transparent)] shadow-[0_0_24px_4px_rgba(253,190,10,.35)]"
      />

      {/* text */}
      <motion.div style={{ y: textY, opacity: textOpacity }} className="relative flex max-w-[620px] flex-col gap-6 max-[900px]:gap-5">
        <motion.span
          {...rise(0)}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-[.78rem] font-medium tracking-[.08em] text-brand uppercase backdrop-blur-sm"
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
                const delay = textDelay + 0.1 + word++ * 0.1;
                return (
                  <span key={w} className="mr-[.22em] inline-block overflow-hidden pb-[.08em] align-bottom last:mr-0">
                    <motion.span
                      className={`inline-block ${w === "Point" ? "text-brand [text-shadow:0_0_40px_rgba(253,190,10,.35)]" : ""}`}
                      initial={{ y: "110%" }}
                      animate={{ y: "0%" }}
                      transition={{ duration: 0.9, delay, ease: EASE }}
                    >
                      {w}
                    </motion.span>
                  </span>
                );
              })}
            </span>
          ))}
        </h1>

        <motion.p {...rise(3)} className="max-w-[44ch] text-[1.1rem] text-soft">
          Repair, upgrade, accessories and detailing for your bike, all in one place.
        </motion.p>

        <motion.div {...rise(4)} className="flex flex-wrap items-center gap-3">
          <BookButton size="lg" label="Book a service" />
          <Link
            href="/products"
            className="group/shop inline-flex items-center gap-2 rounded-[10px] border border-white/15 bg-white/[.04] px-6 py-[.9rem] text-[1rem] font-medium text-ink no-underline backdrop-blur-sm transition-colors hover:border-brand hover:text-brand"
          >
            Shop accessories
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2 transition-transform [stroke-linecap:round] [stroke-linejoin:round] group-hover/shop:translate-x-1">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </motion.div>

        <motion.p {...rise(5)} className="flex flex-wrap gap-x-5 gap-y-1 text-[.95rem] text-muted [&_a]:no-underline [&_a:hover]:text-brand">
          <a href={tel(SITE.phone1)}>{SITE.phone1}</a>
          <a href={tel(SITE.phone2)}>{SITE.phone2}</a>
        </motion.p>
      </motion.div>

      {/* hint that the engine can be explored */}
      <motion.p
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ delay: 0.6, duration: 0.8 }}
        className="pointer-events-none absolute right-[max(5vw,calc((100vw_-_1180px)/2))] bottom-7 flex items-center gap-2 text-[.75rem] tracking-[.14em] text-muted uppercase max-[900px]:hidden"
      >
        <span className="h-px w-8 bg-brand/60" />
        Move your mouse to look around the engine
      </motion.p>
    </section>
  );
}

/** A glowing point on an engine part; hover, focus or tap shows what we do there. */
function Spot({ spot, index, open, onOpen }: { spot: (typeof SPOTS)[number]; index: number; open: boolean; onOpen: (on: boolean) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.4 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.25 + index * 0.18, type: "spring", stiffness: 300, damping: 20 }}
      style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%` }}
      className="pointer-events-auto absolute z-10 -translate-x-1/2 -translate-y-1/2"
      onPointerEnter={(e) => e.pointerType === "mouse" && onOpen(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && onOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-label={spot.title}
        onClick={() => onOpen(!open)}
        onFocus={() => onOpen(true)}
        onBlur={(e) => !e.currentTarget.parentElement?.contains(e.relatedTarget as Node) && onOpen(false)}
        className="relative grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0"
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-brand/40 [animation-duration:2.2s] motion-reduce:animate-none" />
        <span className="absolute inset-[7px] rounded-full border border-brand/70 bg-black/40 backdrop-blur-sm" />
        <span className={`relative h-2.5 w-2.5 rounded-full bg-brand shadow-[0_0_12px_#fdbe0a] transition-transform ${open ? "scale-125" : ""}`} />
      </button>

      {open ? (
        <motion.div
          initial={{ opacity: 0, y: spot.below ? -6 : 6, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.22, ease: EASE }}
          className={`absolute left-1/2 w-[230px] -translate-x-1/2 rounded-[14px] border border-white/12 bg-[rgba(10,10,10,.9)] p-4 text-left shadow-[0_20px_40px_-14px_rgba(0,0,0,.95)] backdrop-blur-md ${
            spot.below ? "top-[calc(100%+8px)]" : "bottom-[calc(100%+8px)]"
          }`}
        >
          <p className="text-[.7rem] font-semibold tracking-[.14em] text-brand uppercase">We fix this</p>
          <p className="mt-1 text-[1.05rem] font-medium text-ink">{spot.title}</p>
          <p className="mt-0.5 text-[.85rem] text-soft">{spot.text}</p>
          <Link
            href={"/book?service=" + encodeURIComponent(spot.service)}
            className="mt-3 inline-flex items-center gap-1.5 text-[.85rem] font-medium text-brand no-underline hover:underline"
          >
            Book this
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </motion.div>
      ) : null}
    </motion.div>
  );
}

type MV = MotionValue<number>;

/** The photo's place on screen: cover-fit, then the intro camera, the mouse lean and the scroll push-in. */
function Camera(p: { frame: Frame; pushIn: MV; leanX: MV; leanY: MV; camX: MV; camY: MV; camScale: MV; camRotate: MV; className: string; children: React.ReactNode }) {
  const f = p.frame;
  return (
    <motion.div style={{ scale: p.pushIn }} className={`pointer-events-none absolute inset-0 ${p.className}`}>
      <motion.div style={{ x: p.leanX, y: p.leanY }} className="absolute inset-0">
        <motion.div
          style={{
            left: f.left,
            top: f.top,
            width: f.w,
            height: f.h,
            x: p.camX,
            y: p.camY,
            scale: p.camScale,
            rotate: p.camRotate,
            transformOrigin: `${START.x * 100}% ${START.y * 100}%`,
          }}
          className="absolute"
        >
          {p.children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
