/* PITSTOP 1216 – EDIT THIS FILE for text, contact and services.
   (Products, stock and orders are managed in /admin.)
   Rules: keep the quote marks "like this" and the commas.
   Photos: put image files in the "public/images" folder, then write "/images/name.jpg" here. */
export const SITE = {
  name: "PitStop 1216",
  tagline: "Motorcycle Service Point",
  phone1: "+880 1992 855 696",
  phone2: "+880 1621 809 130",
  whatsapp: "8801992855696", // digits only, country code first
  email: "pitstop1216r@gmail.com",
  formEmail: "pitstop1216r@gmail.com", // contact-form messages are sent to this email
  address: "Abu bakkar madrasa road, 60ft Pirerbag, Chapra Masjid' Mirpur 2, Dhaka 1216",
  locationNote: "",
  hours: "Thu–Mon 11:00AM – 10:00PM · Tues, Wed closed",
  lowStockAt: 5, // show "Only few left" at or below this number
};

export const SERVICES = [
  { name: "Bike service & repair", price: 500, note: "Oil change, brakes, chain, engine work and full checkups", img: "/images/service-repair.jpg" },
  { name: "Modification & upgrade", price: "On request", note: "Lights, exhaust, handlebars, performance upgrades", img: "/images/service-modify.jpg" },
  { name: "Accessories", price: "See shop", note: "Helmets, gloves, bags, parts and more", img: "/images/service-accessories.jpg", link: "#shop" },
  { name: "Wash & detailing", price: 50, note: "Foam wash, polish and protective coating", img: "/images/service-wash.jpg" },
];

export const GALLERY = [
  { img: "/images/work-clutch.jpg", text: "Clutch assembly" },
  { img: "/images/work-gears.jpg", text: "Gearbox" },
  { img: "/images/work-1.jpg", text: "Engine work" },
  { img: "/images/work-2.jpg", text: "Brakes & drivetrain" },
];

// icon can be: shield, wrench, tag, clock
export const TRUST = [
  { icon: "shield", t: "Genuine parts", d: "Original parts and gear only" },
  { icon: "wrench", t: "Expert mechanics", d: "Experienced, trusted technicians" },
  { icon: "tag", t: "Fair prices", d: "Clear prices, no hidden charges" },
  { icon: "clock", t: "Quick service", d: "Most jobs done the same day" },
];

// Shown only if the database cannot be reached.
export const FALLBACK_PRODUCTS = [
  { name: "Full-face helmet", category: "Helmets", price: 6500, qty: 12, img: "" },
  { name: "Riding gloves", category: "Riding gear", price: 2200, qty: 20, img: "" },
  { name: "Armoured jacket", category: "Riding gear", price: 8500, qty: 2, img: "" },
  { name: "Tank bag 15L", category: "Luggage", price: 3800, qty: 6, img: "" },
  { name: "LED auxiliary lights", category: "Parts", price: 3200, qty: 9, img: "" },
  { name: "Brake pads (set)", category: "Parts", price: 1800, qty: 0, img: "" },
  { name: "Engine oil 10W-40 1L", category: "Oils & care", price: 1100, qty: 30, img: "" },
  { name: "Phone mount", category: "Electronics", price: 950, qty: 15, img: "" },
];

export const taka = (p) => (typeof p === "number" ? "৳" + p.toLocaleString("en-IN") : p);
export const tel = (n) => "tel:" + n.replace(/[^\d+]/g, "");
export const wa = (t) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(t)}`;
export const stockOf = (p) => {
  const q = Number(p.qty) || 0;
  if (q <= 0) return { cls: "out", text: "Out of stock" };
  if (q <= SITE.lowStockAt) return { cls: "low", text: "Only few left" };
  return { cls: "in", text: "In stock" };
};
