import { SITE } from "@/config/site";
import { tel } from "@/lib/format";

const q = encodeURIComponent(SITE.mapQuery);

/** "Find us" block (Home, About us and Contact pages): address, hours, directions button and a dark-styled Google map. */
export function LocationMap() {
  return (
    <section aria-labelledby="find-us" className="px-[max(5vw,calc((100vw_-_1180px)/2))] pb-16">
      <div className="grid grid-cols-[1fr_1.7fr] overflow-hidden rounded-[22px] border border-line bg-panel max-[860px]:grid-cols-1">
        <div className="flex flex-col justify-center gap-4 p-8 max-[560px]:p-6">
          <p className="text-[.8rem] font-medium tracking-[.14em] text-brand uppercase">Find us</p>
          <h2 id="find-us" className="text-[clamp(1.5rem,3vw,2rem)] tracking-[.03em] uppercase">
            Visit the workshop
          </h2>
          <p className="text-soft">{SITE.address}</p>
          <p className="text-[.9rem] text-muted">{SITE.hours}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${q}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[10px] bg-brand px-5 py-3 text-[.95rem] font-medium text-black no-underline transition-transform hover:-translate-y-px"
            >
              Get directions
            </a>
            <a href={tel(SITE.phone1)} className="inline-flex items-center rounded-[10px] border border-white/15 px-5 py-3 text-[.95rem] text-ink no-underline transition-colors hover:border-brand hover:text-brand">
              Call {SITE.phone1}
            </a>
          </div>
        </div>
        <div className="relative min-h-[320px] bg-raised">
          <iframe
            title={`Map: ${SITE.name}`}
            src={`https://www.google.com/maps?q=${q}&z=16&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0 [filter:invert(92%)_hue-rotate(180deg)_saturate(.7)_contrast(.95)] transition-[filter] duration-500 hover:[filter:none]"
          />
        </div>
      </div>
    </section>
  );
}
