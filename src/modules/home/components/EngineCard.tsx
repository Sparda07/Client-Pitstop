"use client";

import { useAnimationFrame, useInView, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";

// A single-cylinder four-stroke engine in cut-away. One full cycle is two crank turns (720°):
// intake 0–180, compression 180–360, power 360–540, exhaust 540–720.
const CX = 100, CY = 178; // crankshaft centre
const R = 22; // crank throw
const L = 64; // connecting rod length
const IDLE = 0.26; // degrees per millisecond
const REV = 1.1;
const STROKES = ["Intake", "Compression", "Power", "Exhaust"] as const;

const rad = (d: number) => (d * Math.PI) / 180;

/** Every moving part's position for a cycle angle. */
function geom(a: number) {
  const t = rad(a);
  const pin = { x: CX + R * Math.sin(t), y: CY - R * Math.cos(t) };
  const wrist = CY - (R * Math.cos(t) + Math.sqrt(L * L - R * R * Math.sin(t) ** 2)); // piston pin height
  const lift = (from: number) => (a >= from && a <= from + 180 ? 5 * Math.sin(rad(a - from)) : 0);
  const spark = a > 350 && a < 374 ? 1 - Math.abs(a - 362) / 12 : 0;
  // gas in the cylinder: fresh mix while it comes in and is squeezed, fire on the power stroke
  const fire = a >= 358 && a < 540 ? Math.max(0, 1 - (a - 358) / 170) : 0;
  const mix = a < 358 ? 0.08 + 0.1 * Math.min(1, a / 300) : 0;
  return { pin, wrist, inLift: lift(0), exLift: lift(540), spark, fire, mix, crank: a % 360 };
}

/** Floating card with the running engine. Hover (or tap) to rev it; still when the user prefers less motion. */
export function EngineCard() {
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box);
  const reduce = useReducedMotion();
  const state = useRef({ a: 40, speed: IDLE, target: IDLE });
  const [stroke, setStroke] = useState(0);
  const strokeRef = useRef(0);
  const el = {
    web: useRef<SVGGElement>(null),
    rod: useRef<SVGLineElement>(null),
    piston: useRef<SVGGElement>(null),
    inV: useRef<SVGGElement>(null),
    exV: useRef<SVGGElement>(null),
    spark: useRef<SVGGElement>(null),
    mix: useRef<SVGRectElement>(null),
    fire: useRef<SVGRectElement>(null),
  };

  useAnimationFrame((_, dt) => {
    if (reduce || !inView) return;
    const s = state.current;
    s.speed += (s.target - s.speed) * Math.min(1, dt / 450);
    s.a = (s.a + s.speed * Math.min(dt, 50)) % 720;
    const g = geom(s.a);
    el.web.current?.setAttribute("transform", `rotate(${g.crank} ${CX} ${CY})`);
    el.rod.current?.setAttribute("x1", String(g.pin.x));
    el.rod.current?.setAttribute("y1", String(g.pin.y));
    el.rod.current?.setAttribute("y2", String(g.wrist));
    el.piston.current?.setAttribute("transform", `translate(0 ${g.wrist - 12})`);
    el.inV.current?.setAttribute("transform", `translate(0 ${g.inLift})`);
    el.exV.current?.setAttribute("transform", `translate(0 ${g.exLift})`);
    el.spark.current?.setAttribute("opacity", String(g.spark));
    for (const [r, o] of [[el.mix, g.mix], [el.fire, g.fire]] as const) {
      r.current?.setAttribute("height", String(Math.max(0, g.wrist - 12 - 62)));
      r.current?.setAttribute("opacity", String(o));
    }
    const k = Math.floor(s.a / 180);
    if (k !== strokeRef.current) setStroke((strokeRef.current = k));
  });

  const rev = (on: boolean) => (state.current.target = on ? REV : IDLE);
  const g = geom(state.current.a); // first paint (and the still picture for reduced motion)
  const metal = "#2b2b2b", edge = "#5a5a5a";

  return (
    <div
      ref={box}
      onPointerEnter={(e) => e.pointerType === "mouse" && rev(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && rev(false)}
      onClick={() => rev(state.current.target === IDLE)}
      className="group/engine cursor-pointer overflow-hidden rounded-[18px] border border-white/15 bg-[rgba(12,12,12,.88)] shadow-[0_24px_50px_-20px_rgba(0,0,0,.95)] backdrop-blur-md"
    >
      <svg viewBox="48 18 104 208" role="img" aria-label="Animated motorcycle engine: piston, crankshaft and valves" className="block w-full">
        <defs>
          <linearGradient id="eng-fire" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffd25a" />
            <stop offset="1" stopColor="#ff5a1f" />
          </linearGradient>
          <linearGradient id="eng-piston" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#6d6d6d" />
            <stop offset=".5" stopColor="#bdbdbd" />
            <stop offset="1" stopColor="#5e5e5e" />
          </linearGradient>
        </defs>

        {/* crankcase */}
        <circle cx={CX} cy={CY} r="42" fill="#0d0d0d" stroke={edge} strokeWidth="1.2" />
        <circle cx={CX} cy={CY} r="47" fill="none" stroke="rgba(253,190,10,.25)" strokeWidth=".8" strokeDasharray="2 4" />

        {/* turning crank: counterweight, arm, crank pin */}
        <g ref={el.web} transform={`rotate(${g.crank} ${CX} ${CY})`}>
          <path d={`M${CX - 31} ${CY} A31 31 0 0 0 ${CX + 31} ${CY} Z`} fill={metal} stroke={edge} strokeWidth="1" />
          <rect x={CX - 7} y={CY - R - 7} width="14" height={R + 10} rx="7" fill={metal} stroke={edge} strokeWidth="1" />
          <circle cx={CX} cy={CY - R} r="4.5" fill="#fdbe0a" />
          <circle cx={CX} cy={CY} r="6" fill="#151515" stroke={edge} />
        </g>

        {/* cylinder with cooling fins */}
        {Array.from({ length: 8 }, (_, i) => 72 + i * 10).map((y) => (
          <g key={y} stroke="#333" strokeWidth="4" strokeLinecap="round">
            <line x1="56" y1={y} x2="70" y2={y} />
            <line x1="130" y1={y} x2="144" y2={y} />
          </g>
        ))}
        <rect x="70" y="62" width="60" height="88" fill="#121212" stroke={edge} strokeWidth="1.2" />

        {/* gas in the cylinder */}
        <rect ref={el.mix} x="72" y="62" width="56" height={Math.max(0, g.wrist - 74)} fill="#4aa3ff" opacity={g.mix} />
        <rect ref={el.fire} x="72" y="62" width="56" height={Math.max(0, g.wrist - 74)} fill="url(#eng-fire)" opacity={g.fire} />

        {/* connecting rod and piston */}
        <line ref={el.rod} x1={g.pin.x} y1={g.pin.y} x2={CX} y2={g.wrist} stroke="#8d8d8d" strokeWidth="7" strokeLinecap="round" />
        <g ref={el.piston} transform={`translate(0 ${g.wrist - 12})`}>
          <rect x="73" y="0" width="54" height="30" rx="3" fill="url(#eng-piston)" />
          <rect x="73" y="0" width="54" height="2.5" rx="1" fill="#fdbe0a" />
          <line x1="73" y1="6" x2="127" y2="6" stroke="#3a3a3a" strokeWidth="1.2" />
          <line x1="73" y1="10" x2="127" y2="10" stroke="#3a3a3a" strokeWidth="1.2" />
          <circle cx={CX} cy="12" r="3.5" fill="#2a2a2a" stroke="#777" />
        </g>

        {/* valves (they open down into the cylinder) */}
        <g ref={el.inV} transform={`translate(0 ${g.inLift})`}>
          <line x1="86" y1="30" x2="86" y2="60" stroke="#9a9a9a" strokeWidth="2.4" />
          <path d="M79 63 L93 63 L88 58 L84 58 Z" fill="#b5b5b5" />
        </g>
        <g ref={el.exV} transform={`translate(0 ${g.exLift})`}>
          <line x1="114" y1="30" x2="114" y2="60" stroke="#9a9a9a" strokeWidth="2.4" />
          <path d="M107 63 L121 63 L116 58 L112 58 Z" fill="#b5b5b5" />
        </g>

        {/* cylinder head with ports, and the spark plug */}
        <path d="M64 40 h72 v20 h-72 Z" fill={metal} stroke={edge} strokeWidth="1.2" />
        <path d="M64 46 h-12 v8 h12" fill="none" stroke="#4aa3ff" strokeOpacity=".6" strokeWidth="1.5" />
        <path d="M136 46 h12 v8 h-12" fill="none" stroke="#ff7a3a" strokeOpacity=".6" strokeWidth="1.5" />
        <rect x="96" y="22" width="8" height="20" rx="1.5" fill="#d9d9d9" />
        <rect x="94.5" y="34" width="11" height="6" rx="1" fill="#777" />
        <line x1="100" y1="42" x2="100" y2="64" stroke="#d9d9d9" strokeWidth="1.6" />
        <g ref={el.spark} opacity={g.spark}>
          <circle cx="100" cy="66" r="7" fill="#fff6c2" opacity=".55" />
          <path d="M100 58 L102 64 L108 66 L102 68 L100 74 L98 68 L92 66 L98 64 Z" fill="#fff" />
        </g>
      </svg>

      <div className="flex items-center justify-center gap-1.5 border-t border-white/10 px-2 py-[.45rem] text-[.66rem] font-semibold tracking-[.1em] whitespace-nowrap text-brand uppercase">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_8px_#fdbe0a]" />
        {STROKES[stroke]}
      </div>
    </div>
  );
}
