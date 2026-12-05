"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

/** Big photo with thumbnails underneath; swipe or use the arrows to go through the photos. */
export function BikeGallery({ images, title, sold }: { images: string[]; title: string; sold: boolean }) {
  const [i, setI] = useState(0);
  const go = (d: number) => setI((n) => (n + d + images.length) % images.length);

  if (!images.length) {
    return <div className="grid aspect-[4/3] place-items-center rounded-[20px] border border-line bg-raised text-muted">No photos yet</div>;
  }

  return (
    <div className="grid gap-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] border border-line bg-raised">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.img
            key={i}
            src={images[i]}
            alt={`${title} – photo ${i + 1}`}
            draggable={false}
            className="absolute inset-0 h-full w-full cursor-grab object-cover active:cursor-grabbing"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            drag={images.length > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={(_, info) => (info.offset.x < -50 ? go(1) : info.offset.x > 50 ? go(-1) : null)}
          />
        </AnimatePresence>
        {sold ? (
          <span className="absolute top-4 left-4 rounded-full bg-danger px-4 py-1.5 text-[.8rem] font-semibold tracking-[.08em] text-white uppercase">Sold</span>
        ) : null}
        {images.length > 1 ? (
          <>
            {[-1, 1].map((d) => (
              <button
                key={d}
                onClick={() => go(d)}
                aria-label={d > 0 ? "Next photo" : "Previous photo"}
                className={`absolute top-1/2 grid h-11 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition-colors hover:border-brand hover:bg-brand hover:text-black ${d > 0 ? "right-4" : "left-4"}`}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className={`h-5 w-5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round] ${d < 0 ? "rotate-180" : ""}`}>
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </button>
            ))}
            <span className="absolute right-4 bottom-4 rounded-full bg-black/70 px-3 py-1 text-[.78rem] text-ink">
              {i + 1} / {images.length}
            </span>
          </>
        ) : null}
      </div>
      {images.length > 1 ? (
        <div className="grid grid-cols-6 gap-2 max-[560px]:grid-cols-4">
          {images.map((src, k) => (
            <button
              key={src + k}
              onClick={() => setI(k)}
              aria-label={`Show photo ${k + 1}`}
              aria-pressed={k === i}
              className={`aspect-square cursor-pointer overflow-hidden rounded-[12px] border-2 p-0 transition-[border-color,opacity] ${k === i ? "border-brand" : "border-transparent opacity-60 hover:opacity-100"}`}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
