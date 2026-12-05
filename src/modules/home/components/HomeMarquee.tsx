import { SERVICES } from "@/config/site";

const WORDS = [...SERVICES.map((s) => s.name), "Genuine parts", "Riding gear"];

/** Endless sliding strip of what the shop does. Pauses while the mouse is over it. */
export function HomeMarquee() {
  const row = (hidden: boolean) => (
    <div aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {WORDS.map((w, i) => (
        <span key={w} className="flex items-center">
          <span
            className={`px-8 text-[clamp(1.4rem,3vw,2.2rem)] font-light tracking-[.04em] whitespace-nowrap uppercase ${
              i % 2 ? "text-transparent [-webkit-text-stroke:1px_rgba(244,244,244,.45)]" : "text-ink"
            }`}
          >
            {w}
          </span>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-brand">
            <path d="M12 2l2.6 7.4H22l-6 4.6 2.3 7.5L12 17l-6.3 4.5L8 14 2 9.4h7.4z" />
          </svg>
        </span>
      ))}
    </div>
  );
  return (
    <div className="group relative overflow-hidden border-y border-line bg-panel py-5 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <div className="flex w-max animate-[marquee_38s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
