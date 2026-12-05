// Content for the Services page, built only from the facts in config/site.ts.
import { SERVICES, SITE, TRUST } from "@/config/site";
import { taka } from "@/lib/format";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Oil change, brakes and full checkups" → ["Oil change", "Brakes", "Full checkups"] */
export const includedItems = (note: string): string[] =>
  note
    .split(/,\s*|\s+and\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(cap);

/** Lowest price that is a number, or null. */
export const lowestPrice = (items: { price: number | string }[]): number | null => {
  const nums = items.map((s) => s.price).filter((p): p is number => typeof p === "number");
  return nums.length ? Math.min(...nums) : null;
};

/** The facts in the yellow stats bar. */
export function servicesStats(): { value: string; label: string; sub?: string }[] {
  const from = lowestPrice(SERVICES);
  // "Thu–Mon 11:00AM – 10:00PM · Tues, Wed closed" → days "Thu–Mon", time "11:00AM – 10:00PM"
  const [, days = "", time = ""] = /^(\S+)\s+(.*)$/.exec(SITE.hours.split(" · ")[0]) ?? [];
  const quick = TRUST.find((t) => t.icon === "clock");
  return [
    { value: String(SERVICES.length), label: "Services under one roof" },
    { value: from != null ? taka(from) : "Fair", label: "Starting price" },
    { value: quick ? "Same day" : "Quick", label: "Most jobs" },
    { value: days, label: "Open", sub: time },
  ];
}

/** "How it works" steps. */
export const STEPS = [
  { title: "Book", text: "Use the booking form or WhatsApp and tell us your bike and what it needs." },
  { title: "Bring your bike", text: `Come to the workshop at a time that suits you – ${SITE.hours.split(" · ")[0]}.` },
  { title: "We check & quote", text: "Our mechanics check the bike and explain the work and the price before they start." },
  { title: "Ride away", text: "Most jobs are done the same day – pick up your bike and get back on the road." },
];

/** Questions and answers, every answer taken from the site's own information. */
export function servicesFaq(): { q: string; a: string }[] {
  const priced = SERVICES.filter((s) => typeof s.price === "number")
    .map((s) => `${s.name} from ${taka(s.price)}`)
    .join(", ");
  const onRequest = SERVICES.filter((s) => typeof s.price !== "number" && !s.link).map((s) => s.name.toLowerCase());
  const genuine = TRUST.find((t) => t.icon === "shield");
  const quick = TRUST.find((t) => t.icon === "clock");
  return [
    { q: "How do I book a service?", a: "Fill in the booking form on this site or message us on WhatsApp. We confirm your booking on WhatsApp." },
    { q: "How much does a service cost?", a: `${priced}.${onRequest.length ? ` Prices for ${onRequest.join(" and ")} are given on request, after we see the bike.` : ""}` },
    ...(quick ? [{ q: "How long will it take?", a: `${quick.d}. If a part has to be ordered, we tell you before we start.` }] : []),
    ...(genuine ? [{ q: "Do you use genuine parts?", a: `${genuine.d}.` }] : []),
    { q: "When are you open?", a: SITE.hours + "." },
    { q: "Where is the workshop?", a: SITE.address + "." },
  ];
}
