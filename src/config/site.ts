/* PITSTOP 1216 – EDIT THIS FILE for text, contact and services.
   (Products, stock and orders are managed in /admin.)
   Rules: keep the quote marks "like this" and the commas.
   Photos: put image files in the "public/images" folder, then write "/images/name.jpg" here. */

import type { PublicProduct } from "@/modules/products/types";

export interface SiteInfo {
  name: string;
  tagline: string;
  phone1: string;
  phone2: string;
  email: string;
  /** contact-form messages are sent to this email */
  formEmail: string;
  address: string;
  locationNote: string;
  hours: string;
  /** weekdays the shop is closed, 0 = Sunday … 6 = Saturday; the booking calendar greys these out */
  closedDays: number[];
  /** opening and closing hour (24-hour clock), used for the "Open now" badge */
  opens: number;
  closes: number;
  /** show "Only few left" at or below this number */
  lowStockAt: number;
  /** what the map at the bottom of the page shows: the shop's name/address, or "latitude,longitude" for an exact pin */
  mapQuery: string;
  /** the shop's own Google Maps link ("Open in Google Maps") */
  mapLink: string;
}

export interface Service {
  name: string;
  price: number | string;
  note: string;
  img: string;
  /** set = the card links here instead of to the booking form */
  link?: string;
}

export interface GalleryItem {
  img: string;
  text: string;
}

export type TrustIcon = "shield" | "wrench" | "tag" | "clock";

export interface TrustItem {
  icon: TrustIcon;
  t: string;
  d: string;
}

export const SITE: SiteInfo = {
  name: "PitStop 1216",
  tagline: "Motorcycle Service Point",
  phone1: "+880 1992 855 696",
  phone2: "+880 1621 809 130",
  email: "pitstop1216r@gmail.com",
  formEmail: "pitstop1216r@gmail.com", // contact-form messages are sent to this email
  address: "Abu bakkar madrasa road, 60ft Pirerbag, Chapra Masjid' Mirpur 2, Dhaka 1216",
  locationNote: "",
  hours: "Thu–Mon 11:00AM – 10:00PM · Tues, Wed closed",
  closedDays: [2, 3], // Tuesday and Wednesday – keep in step with "hours" above
  opens: 11, // 11:00 AM – keep in step with "hours" above
  closes: 22, // 10:00 PM
  lowStockAt: 5, // show "Only few left" at or below this number
  // Map pin (Home, About us and Contact pages). This finds the shop's own Google Maps listing
  // (https://maps.app.goo.gl/2cEHruGxGoEyxzYE9). For an exact spot you can also use "23.7905616,90.3649201".
  mapQuery: "PitStop1216, North Pirerbag, Dhaka 1216",
  mapLink: "https://maps.app.goo.gl/2cEHruGxGoEyxzYE9",
};

export const SERVICES: Service[] = [
  { name: "Bike service & repair", price: 500, note: "Oil change, brakes, chain, engine work and full checkups", img: "/images/service-repair.jpg" },
  { name: "Modification & upgrade", price: "On request", note: "Lights, exhaust, handlebars, performance upgrades", img: "/images/service-modify.jpg" },
  { name: "Accessories", price: "See shop", note: "Helmets, gloves, bags, parts and more", img: "/images/service-accessories.jpg", link: "/products" },
  { name: "Wash & detailing", price: 50, note: "Foam wash, polish and protective coating", img: "/images/service-wash.jpg" },
];

export const GALLERY: GalleryItem[] = [
  { img: "/images/work-clutch.jpg", text: "Clutch assembly" },
  { img: "/images/work-gears.jpg", text: "Gearbox" },
  { img: "/images/work-1.jpg", text: "Engine work" },
  { img: "/images/work-2.jpg", text: "Brakes & drivetrain" },
];

// icon can be: shield, wrench, tag, clock
export const TRUST: TrustItem[] = [
  { icon: "shield", t: "Genuine parts", d: "Original parts and gear only" },
  { icon: "wrench", t: "Expert mechanics", d: "Experienced, trusted technicians" },
  { icon: "tag", t: "Fair prices", d: "Clear prices, no hidden charges" },
  { icon: "clock", t: "Quick service", d: "Most jobs done the same day" },
];

/* ===== HOME PAGE MARKETING =====
   Big sliding banners at the top of the home page, and the two smaller promo tiles next to them.
   Replace the pictures, words and links with your own offers and campaigns. */
export interface Banner {
  title: string;
  text: string;
  /** button text */
  cta: string;
  /** where the button goes, e.g. "/book" or "/products" */
  href: string;
  img: string;
  /** small label above the title, e.g. "New" or "Service" */
  tag?: string;
}

export const BANNERS: Banner[] = [
  { tag: "Service", title: "Bike service & repair", text: "Oil change, brakes, chain, engine work and full checkups – from ৳500.", cta: "Book now", href: "/book?service=Bike%20service%20%26%20repair", img: "/images/service-repair.jpg" },
  { tag: "Upgrade", title: "Modification & upgrade", text: "Lights, exhaust, handlebars and performance upgrades for your bike.", cta: "Plan your upgrade", href: "/book?service=Modification%20%26%20upgrade", img: "/images/service-modify.jpg" },
  { tag: "Detailing", title: "Wash & detailing", text: "Foam wash, polish and protective coating – from ৳50.", cta: "Book a wash", href: "/book?service=Wash%20%26%20detailing", img: "/images/service-wash.jpg" },
];

export const PROMOS: Banner[] = [
  { tag: "Shop", title: "Helmets, gloves & riding gear", text: "Genuine gear and parts in stock.", cta: "Shop now", href: "/products", img: "/images/service-accessories.jpg" },
  { tag: "Our work", title: "From clutch to brakes", text: "See the jobs our mechanics do every day.", cta: "See our work", href: "/about", img: "/images/work-clutch.jpg" },
];

// Shown only if the database cannot be reached.
export const FALLBACK_PRODUCTS: PublicProduct[] = [
  { name: "Full-face helmet", category: "Helmets", price: 6500, qty: 12, img: "" },
  { name: "Riding gloves", category: "Riding gear", price: 2200, qty: 20, img: "" },
  { name: "Armoured jacket", category: "Riding gear", price: 8500, qty: 2, img: "" },
  { name: "Tank bag 15L", category: "Luggage", price: 3800, qty: 6, img: "" },
  { name: "LED auxiliary lights", category: "Parts", price: 3200, qty: 9, img: "" },
  { name: "Brake pads (set)", category: "Parts", price: 1800, qty: 0, img: "" },
  { name: "Engine oil 10W-40 1L", category: "Oils & care", price: 1100, qty: 30, img: "" },
  { name: "Phone mount", category: "Electronics", price: 950, qty: 15, img: "" },
];
