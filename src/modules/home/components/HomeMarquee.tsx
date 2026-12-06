import { SERVICES } from "@/config/site";

const WORDS = [...SERVICES.map((s) => s.name), "Genuine parts", "Riding gear"];

/** Slim endless strip of what the shop does. Pauses while the mouse is over it; each word lights up on hover. */
export function HomeMarquee() {
  const row = (hidden: boolean) => (
    <div aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {WORDS.map((w, i) => (
        <span key={w} className="flex items-center">
          <span
            className={`px-5 text-[clamp(.85rem,1.5vw,1.15rem)] font-medium tracking-[.14em] whitespace-nowrap uppercase transition-colors duration-300 max-[560px]:px-4 ${
              i % 2
                ? "text-transparent [-webkit-text-stroke:.8px_rgba(244,244,244,.5)] hover:text-brand hover:[-webkit-text-stroke:0]"
                : "text-ink hover:text-brand"
            }`}
          >
            {w}
          </span>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3 w-3 shrink-0 animate-[spin-slow_6s_linear_infinite] fill-brand motion-reduce:animate-none">
            <path d="M12 2l2.6 7.4H22l-6 4.6 2.3 7.5L12 17l-6.3 4.5L8 14 2 9.4h7.4z" />
          </svg>
        </span>
      ))}
    </div>
  );
  return (
    <div className="group relative overflow-hidden border-y border-white/[.06] bg-[linear-gradient(90deg,#0c0c0c,#141414_50%,#0c0c0c)] py-[.7rem] [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
      {/* thin moving shine along the top edge */}
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(253,190,10,.55),transparent)] bg-[length:40%_100%] bg-no-repeat animate-[shine_6s_linear_infinite] motion-reduce:hidden" />
      <div className="flex w-max animate-[marquee_42s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
