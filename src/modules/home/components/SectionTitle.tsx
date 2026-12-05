import Link from "next/link";
import { Reveal } from "@/components/site/motion/Reveal";

/** Home page section heading: small yellow eyebrow, big title and an optional "see all" link. */
export function SectionTitle({ eyebrow, title, link }: { eyebrow: string; title: string; link?: [string, string] }) {
  return (
    <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[.8rem] font-medium tracking-[.14em] text-brand uppercase">{eyebrow}</p>
        <h2 className="mt-2 text-[clamp(1.7rem,3.5vw,2.4rem)] tracking-[.03em] uppercase">{title}</h2>
      </div>
      {link ? (
        <Link href={link[0]} className="text-[.9rem] text-muted no-underline transition-colors hover:text-brand">
          {link[1]} →
        </Link>
      ) : null}
    </Reveal>
  );
}

/** Standard horizontal padding and spacing of a home page section. */
export const homeSection = "px-[max(5vw,calc((100vw_-_1180px)/2))] pb-20 max-[560px]:pb-14";
