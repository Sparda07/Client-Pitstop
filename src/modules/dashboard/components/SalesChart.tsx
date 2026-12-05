"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { takaAdmin as taka } from "@/lib/format";
import type { ChartPoint } from "../types";

const SALES = "#fdbe0a";
const PROFIT = "#3ecf8e";
const H = 250;
const PAD = { top: 12, right: 8, bottom: 26, left: 52 };

/** "৳12k" style axis numbers. */
const short = (n: number) => {
  const a = Math.abs(n);
  const s = a >= 100000 ? (a / 100000).toFixed(a >= 1000000 ? 0 : 1) + "L" : a >= 1000 ? (a / 1000).toFixed(a >= 10000 ? 0 : 1) + "k" : String(Math.round(a));
  return (n < 0 ? "−৳" : "৳") + s.replace(".0", "");
};

/** Nice round step for about four grid lines. */
function niceStep(range: number): number {
  const raw = range / 4 || 1;
  const p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw) ?? raw;
}

/** Sales as bars, profit as a line, with a hover tooltip. One money axis. */
export function SalesChart({ points }: { points: ChartPoint[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const empty = points.every((p) => p.sales === 0 && p.profit === 0);
  const hi = Math.max(0, ...points.map((p) => Math.max(p.sales, p.profit)));
  const lo = Math.min(0, ...points.map((p) => p.profit));
  const step = niceStep(hi - lo || 1000);
  const top = Math.max(step, Math.ceil(hi / step) * step);
  const bottom = Math.floor(lo / step) * step;
  const ticks: number[] = [];
  for (let v = bottom; v <= top + 1e-9; v += step) ticks.push(v);

  const iw = w - PAD.left - PAD.right, ih = H - PAD.top - PAD.bottom;
  const band = iw / Math.max(1, points.length);
  const barW = Math.max(2, Math.min(28, band - 2)); // 2px gap between neighbours
  const x = (i: number) => PAD.left + band * i + band / 2;
  const y = (v: number) => PAD.top + ((top - v) / (top - bottom || 1)) * ih;
  const zero = y(0);
  const labelEvery = Math.ceil(points.length / Math.max(2, Math.floor(iw / 64)));
  const profitPath = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.profit).toFixed(1)}`).join(" ");
  const h = hover !== null ? points[hover] : null;

  return (
    <div ref={box} className="relative">
      <div className="mb-2 flex items-center gap-4 text-[.78rem] text-soft" aria-hidden="true">
        <span className="flex items-center gap-1.5">
          <i className="h-2.5 w-2.5 rounded-[3px]" style={{ background: SALES }} /> Sales
        </span>
        <span className="flex items-center gap-1.5">
          <i className="h-[3px] w-3.5 rounded-full" style={{ background: PROFIT }} /> Profit
        </span>
      </div>

      <svg width={w} height={H} className="block max-w-full" role="img" aria-label="Sales and profit chart" onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={w - PAD.right} y1={y(t)} y2={y(t)} stroke={t === 0 ? "#3a3a3a" : "#222"} strokeDasharray={t === 0 ? undefined : "3 4"} />
            <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#8a8a8a">
              {short(t)}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          i % labelEvery === 0 ? (
            <text key={"l" + i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#8a8a8a">
              {p.label}
            </text>
          ) : null,
        )}
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={H - PAD.bottom} stroke="#ffffff" strokeOpacity=".18" />}

        {points.map((p, i) => {
          if (p.sales <= 0) return null;
          const bh = zero - y(p.sales), r = Math.min(4, barW / 2, bh);
          const x0 = x(i) - barW / 2;
          return (
            <motion.path
              key={"b" + i + "-" + points.length}
              d={`M${x0},${zero} V${zero - bh + r} Q${x0},${zero - bh} ${x0 + r},${zero - bh} H${x0 + barW - r} Q${x0 + barW},${zero - bh} ${x0 + barW},${zero - bh + r} V${zero} Z`}
              fill={SALES}
              fillOpacity={hover === null || hover === i ? 1 : 0.45}
              style={{ transformOrigin: `${x(i)}px ${zero}px` }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.5, delay: Math.min(i * 0.015, 0.4), ease: [0.2, 0.8, 0.2, 1] }}
            />
          );
        })}

        {!empty && (
          <>
            <motion.path d={profitPath} fill="none" stroke={PROFIT} strokeWidth="2" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, delay: 0.3 }} />
            {points.map((p, i) =>
              p.orders > 0 || hover === i ? <circle key={"d" + i} cx={x(i)} cy={y(p.profit)} r={hover === i ? 5 : 4} fill={PROFIT} stroke="#141414" strokeWidth="2" /> : null,
            )}
          </>
        )}

        {/* hover targets wider than the bars */}
        {points.map((_, i) => (
          <rect key={"h" + i} x={PAD.left + band * i} y={PAD.top} width={band} height={ih} fill="transparent" onMouseEnter={() => setHover(i)} onClick={() => setHover(i)} />
        ))}
      </svg>

      {empty ? <p className="pointer-events-none absolute inset-x-0 top-[45%] text-center text-[.9rem] text-muted">No sales in this period yet</p> : null}

      {h && hover !== null ? (
        <div
          className="pointer-events-none absolute z-10 min-w-[150px] rounded-[12px] border border-line bg-[#0c0c0c]/95 px-3 py-2 text-[.8rem] shadow-[0_12px_30px_-8px_rgba(0,0,0,.9)]"
          style={{ left: Math.min(Math.max(x(hover) - 75, 0), w - 160), top: 24 }}
        >
          <p className="mb-1 font-semibold text-ink">{h.label}</p>
          <p className="flex justify-between gap-4 text-soft">
            <span>
              <i className="mr-1.5 inline-block h-2 w-2 rounded-[2px]" style={{ background: SALES }} />
              Sales
            </span>
            <b className="font-semibold text-ink">{taka(h.sales)}</b>
          </p>
          <p className="flex justify-between gap-4 text-soft">
            <span>
              <i className="mr-1.5 inline-block h-[3px] w-2.5 rounded-full align-middle" style={{ background: PROFIT }} />
              Profit
            </span>
            <b className="font-semibold text-ink">{taka(h.profit)}</b>
          </p>
          <p className="flex justify-between gap-4 text-muted">
            <span>Orders</span>
            <span>{h.orders}</span>
          </p>
        </div>
      ) : null}

      {/* the same numbers as a table, for screen readers */}
      <table className="sr-only">
        <caption>Sales and profit</caption>
        <thead>
          <tr>
            <th>Period</th>
            <th>Sales</th>
            <th>Profit</th>
            <th>Orders</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.label}>
              <td>{p.label}</td>
              <td>{taka(p.sales)}</td>
              <td>{taka(p.profit)}</td>
              <td>{p.orders}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
