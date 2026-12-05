import Link from "next/link";
import { Reveal } from "@/components/site/motion/Reveal";
import { TrustIcon } from "@/components/site/TrustIcon";
import { TRUST } from "@/config/site";

/** Short "Why choose us": four reasons in one row, each lifting and glowing on hover. */
export function WhyStrip() {
  return (
    <section className="px-[max(5vw,calc((100vw_-_1180px)/2))] pb-20 max-[560px]:pb-14" aria-labelledby="why-title">
      <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[.8rem] font-medium tracking-[.14em] text-brand uppercase">Why riders trust us</p>
          <h2 id="why-title" className="mt-2 text-[clamp(1.7rem,3.5vw,2.4rem)] tracking-[.03em] uppercase">
            Why choose us
          </h2>
        </div>
        <Link href="/about" className="text-[.9rem] text-muted no-underline transition-colors hover:text-brand">
          More about us →
        </Link>
      </Reveal>
      <div className="grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[460px]:grid-cols-1">
        {TRUST.map((t, i) => (
          <Reveal key={t.t} delay={i * 0.08} className="h-full">
            <div className="group relative h-full overflow-hidden rounded-[18px] border border-line bg-panel p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-brand/50 hover:shadow-[0_18px_40px_-20px_rgba(253,190,10,.45)]">
              <span aria-hidden="true" className="absolute -top-10 -right-10 h-28 w-28 rounded-full bg-brand/10 blur-2xl transition-opacity duration-300 group-hover:opacity-100 sm:opacity-0" />
              <span className="mb-4 grid h-12 w-12 place-items-center rounded-[14px] bg-brand/10 transition-transform duration-500 group-hover:rotate-[8deg] group-hover:scale-110 [&_svg]:m-0 [&_svg]:h-6 [&_svg]:w-6">
                <TrustIcon name={t.icon} />
              </span>
              <b className="block text-[1.05rem]">{t.t}</b>
              <span className="text-[.9rem] text-muted">{t.d}</span>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
