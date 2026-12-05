import { BookButton } from "@/components/site/header/BookButton";
import { Reveal } from "@/components/site/motion/Reveal";
import Link from "next/link";

/** Closing call to action on the home page. */
export function BookCta() {
  return (
    <section className="px-[max(5vw,calc((100vw_-_1180px)/2))] pb-20 max-[560px]:pb-14">
      <Reveal>
        <div className="relative isolate overflow-hidden rounded-[26px] border border-brand/25 bg-panel px-10 py-14 text-center max-[560px]:px-6 max-[560px]:py-10">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_120%,rgba(253,190,10,.28),transparent_60%)]" />
          <img src="/images/work-gears.jpg" alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-15" />
          <h2 className="text-[clamp(1.8rem,4.5vw,3rem)] tracking-[.02em] uppercase">Ready for your next ride?</h2>
          <p className="mx-auto mt-3 max-w-[48ch] text-soft">Book a service in a minute. We confirm by email and get your bike back on the road fast.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <BookButton size="lg" label="Book a service" />
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-[10px] border border-white/15 px-6 py-[.9rem] font-medium text-ink no-underline transition-colors hover:border-brand hover:text-brand"
            >
              Send us a message
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
