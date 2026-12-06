import type { ReactNode } from "react";
import { SITE } from "@/config/site";
import { tel } from "@/lib/format";
import { ContactForm } from "@/modules/contact/components/ContactForm";
import { OpenBadge } from "./OpenBadge";

const ICONS = {
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z" />
      <circle cx="12" cy="9" r="2.5" />
    </>
  ),
};

function Card({ icon, title, children }: { icon: keyof typeof ICONS; title: string; children: ReactNode }) {
  return (
    <div className="group flex gap-4 rounded-[18px] border border-white/10 bg-panel p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-[0_18px_40px_-24px_rgba(253,190,10,.45)] [&_a]:no-underline">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[12px] bg-brand/12 text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-black">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
          {ICONS[icon]}
        </svg>
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <b className="text-[.78rem] font-semibold tracking-[.12em] text-brand uppercase">{title}</b>
        {children}
      </div>
    </div>
  );
}

/** Call / email / visit cards with a live "Open now" badge, and the message form (emailed to the shop). */
export function ContactDetails() {
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(SITE.mapQuery)}`;
  return (
    <div className="grid grid-cols-[1fr_1.35fr] items-start gap-10 max-[960px]:grid-cols-1">
      <div className="flex flex-col gap-4">
        <div className="mb-2 flex flex-col gap-3">
          <p className="text-[.8rem] font-medium tracking-[.14em] text-brand uppercase">Get in touch</p>
          <h2 className="text-[clamp(1.8rem,3.4vw,2.5rem)]">Talk to the workshop</h2>
          <p className="max-w-[40ch] text-soft">Call, email or drop by – or send a message and we&apos;ll reply by email.</p>
          <OpenBadge />
        </div>
        <Card icon="phone" title="Call">
          <a href={tel(SITE.phone1)} className="text-[1.05rem] text-ink transition-colors hover:text-brand">
            {SITE.phone1}
          </a>
          <a href={tel(SITE.phone2)} className="text-[1.05rem] text-ink transition-colors hover:text-brand">
            {SITE.phone2}
          </a>
        </Card>
        <Card icon="mail" title="Email">
          <a href={"mailto:" + SITE.email} className="truncate text-[1.05rem] text-ink transition-colors hover:text-brand">
            {SITE.email}
          </a>
        </Card>
        <Card icon="pin" title="Visit">
          <span className="text-ink">{SITE.address}</span>
          {SITE.locationNote && <span className="font-bn font-normal">{SITE.locationNote}</span>}
          <span className="text-[.88rem] text-muted">{SITE.hours}</span>
          {/* the shop on Google Maps */}
          <a
            href={SITE.mapLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open PitStop 1216 in Google Maps"
            className="group/map relative mt-3 block h-[170px] overflow-hidden rounded-[12px] border border-white/10"
          >
            <iframe
              title={`Map: ${SITE.name}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&z=15&output=embed`}
              loading="lazy"
              tabIndex={-1}
              referrerPolicy="no-referrer-when-downgrade"
              className="pointer-events-none absolute inset-0 h-full w-full border-0 [filter:brightness(.88)_saturate(.9)] transition-[filter] duration-500 group-hover/map:[filter:none]"
            />
            <span className="absolute right-2 bottom-2 rounded-full bg-black/75 px-3 py-1 text-[.75rem] font-medium text-ink backdrop-blur-sm transition-colors group-hover/map:bg-brand group-hover/map:text-black">
              View larger map ↗
            </span>
          </a>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={SITE.mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-brand px-3.5 py-2 text-[.85rem] font-semibold text-black transition-[filter] hover:brightness-110"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
                <path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z" />
                <circle cx="12" cy="9" r="2.5" />
              </svg>
              Open in Google Maps
            </a>
            <a
              href={directions}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-[10px] border border-white/15 px-3.5 py-2 text-[.85rem] font-medium text-ink transition-colors hover:border-brand hover:text-brand"
            >
              Get directions
            </a>
          </div>
        </Card>
      </div>
      <ContactForm />
    </div>
  );
}
