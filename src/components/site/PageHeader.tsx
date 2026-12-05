import Link from "next/link";
import type { ReactNode } from "react";
import { Reveal } from "./motion/Reveal";

/**
 * Title band at the top of every inner page: breadcrumb, big title and a short intro,
 * over a darkened photo with a soft yellow glow.
 */
export function PageHeader({ title, intro, image = "/images/hero.jpg", crumbs = [] }: { title: string; intro?: ReactNode; image?: string; crumbs?: [string, string][] }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line px-[max(5vw,calc((100vw_-_1100px)/2))] pt-16 pb-14 max-[560px]:pt-12 max-[560px]:pb-10">
      <img src={image} alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full scale-105 object-cover opacity-30" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_15%_0%,rgba(253,190,10,.16),transparent_55%),linear-gradient(180deg,rgba(0,0,0,.55),#000)]" />
      <Reveal>
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-[.8rem] text-muted">
          <Link href="/" className="no-underline hover:text-brand">
            Home
          </Link>
          {[...crumbs, ["", title] as [string, string]].map(([href, label]) => (
            <span key={label} className="flex items-center gap-2">
              <span aria-hidden="true" className="text-brand">/</span>
              {href ? (
                <Link href={href} className="no-underline hover:text-brand">
                  {label}
                </Link>
              ) : (
                <span className="text-ink">{label}</span>
              )}
            </span>
          ))}
        </nav>
        <h1 className="text-[clamp(2.2rem,6vw,3.8rem)] tracking-[.02em] uppercase">{title}</h1>
        <span aria-hidden="true" className="mt-4 block h-[3px] w-16 rounded-full bg-brand shadow-[0_0_14px_rgba(253,190,10,.6)]" />
        {intro ? <p className="mt-5 max-w-[60ch] text-[1.05rem] text-soft">{intro}</p> : null}
      </Reveal>
    </section>
  );
}
