import { Reveal } from "@/components/site/motion/Reveal";

/**
 * "Genuine parts from": logos of the suppliers marked "Show as a partner" in the admin, sliding
 * sideways without end. Grey until the mouse is over them. Hidden when there are no partners.
 */
export function PartnersStrip({ partners }: { partners: { name: string; logo: string }[] }) {
  if (!partners.length) return null;
  // Repeat short lists so one run is always wider than the screen.
  const run = Array.from({ length: Math.max(1, Math.ceil(8 / partners.length)) }, () => partners).flat();
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="m-0 flex shrink-0 list-none items-center gap-5 p-0 pr-5">
      {run.map((p, i) => (
        <li key={p.name + i} className="shrink-0">
          <div
            title={p.name}
            className="grid h-20 w-44 place-items-center rounded-[16px] border border-white/10 bg-white/[.04] px-5 grayscale transition-[filter,background-color,border-color,transform] duration-300 hover:-translate-y-1 hover:border-brand/50 hover:bg-white hover:grayscale-0"
          >
            {p.logo ? (
              <img src={p.logo} alt={p.name} loading="lazy" className="max-h-12 max-w-full object-contain" />
            ) : (
              <span className="text-center text-[1rem] font-medium tracking-[.04em] text-ink uppercase">{p.name}</span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
  return (
    <section className="pb-20 max-[560px]:pb-14" aria-labelledby="partners-title">
      <Reveal className="mb-8 px-[max(5vw,calc((100vw_-_1180px)/2))]">
        <p className="text-[.8rem] font-medium tracking-[.14em] text-brand uppercase">100% authentic</p>
        <h2 id="partners-title" className="mt-2 text-[clamp(1.7rem,3.5vw,2.4rem)] tracking-[.03em] uppercase">
          Our partners
        </h2>
      </Reveal>
      <div className="group overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <div className="flex w-max animate-[marquee_45s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </section>
  );
}
