"use client";

import { motion, useReducedMotion } from "motion/react";

const COLORS = ["#fdbe0a", "#ffffff", "#ff9d2e", "#fdbe0a", "#ffe08a"];
/** confetti pieces: angle (deg), distance (px), size, shape */
const PIECES = Array.from({ length: 18 }, (_, i) => ({
  angle: (i / 18) * 360 + (i % 2 ? 8 : -6),
  dist: 62 + (i % 3) * 16,
  size: 5 + (i % 4),
  round: i % 3 === 0,
  color: COLORS[i % COLORS.length],
}));
const EASE = [0.2, 0.8, 0.2, 1] as const;

/**
 * "Done!" animation for a placed order or a sent booking: a yellow badge pops in, the tick draws itself,
 * rings ripple out and confetti bursts around it. Shows just the badge when the visitor prefers less motion.
 */
export function SuccessBurst({ size = 112 }: { size?: number }) {
  const still = useReducedMotion();
  return (
    <div className="relative mx-auto grid place-items-center" style={{ width: size * 2, height: size * 1.7 }} aria-hidden="true">
      {!still &&
        [0, 0.35].map((delay) => (
          <motion.span
            key={delay}
            className="absolute rounded-full border-2 border-brand"
            style={{ width: size, height: size }}
            initial={{ scale: 0.7, opacity: 0.8 }}
            animate={{ scale: 2.1, opacity: 0 }}
            transition={{ duration: 1.3, delay: 0.25 + delay, ease: "easeOut" }}
          />
        ))}

      {!still &&
        PIECES.map((p, i) => {
          const rad = (p.angle * Math.PI) / 180;
          return (
            <motion.span
              key={i}
              className="absolute"
              style={{
                width: p.size,
                height: p.round ? p.size : p.size * 2.2,
                background: p.color,
                borderRadius: p.round ? 99 : 2,
              }}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.4, rotate: 0 }}
              animate={{
                x: Math.cos(rad) * (size / 2 + p.dist),
                y: [0, Math.sin(rad) * (size / 2 + p.dist), Math.sin(rad) * (size / 2 + p.dist) + 26],
                opacity: [0, 1, 0],
                scale: [0.4, 1, 0.8],
                rotate: p.angle * 2,
              }}
              transition={{
                duration: 1.25,
                delay: 0.3 + (i % 5) * 0.025,
                ease: EASE,
                times: [0, 0.55, 1],
              }}
            />
          );
        })}

      <motion.div
        className="relative grid place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffe08a,#fdbe0a_55%,#e09a00)] shadow-[0_0_0_10px_rgba(253,190,10,.1),0_20px_50px_-12px_rgba(253,190,10,.7)]"
        style={{ width: size, height: size }}
        initial={still ? false : { scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 15, delay: 0.1 }}
      >
        <svg
          viewBox="0 0 24 24"
          className="fill-none stroke-black stroke-[2.6] [stroke-linecap:round] [stroke-linejoin:round]"
          style={{ width: size * 0.5, height: size * 0.5 }}
        >
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            initial={still ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, delay: 0.45, ease: "easeOut" }}
          />
        </svg>
      </motion.div>
    </div>
  );
}
