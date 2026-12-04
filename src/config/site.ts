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
  /** digits only, country code first */
  whatsapp: string;
  email: string;
  /** contact-form messages are sent to this email */
  formEmail: string;
  address: string;
  locationNote: string;
  hours: string;
  /** show "Only few left" at or below this number */
  lowStockAt: number;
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
  whatsapp: "8801992855696", // digits only, country code first
  email: "pitstop1216r@gmail.com",
  formEmail: "pitstop1216r@gmail.com", // contact-form messages are sent to this email
  address: "Abu bakkar madrasa road, 60ft Pirerbag, Chapra Masjid' Mirpur 2, Dhaka 1216",
  locationNote: "",
  hours: "Thu–Mon 11:00AM – 10:00PM · Tues, Wed closed",
  lowStockAt: 5, // show "Only few left" at or below this number
};

export const SERVICES: Service[] = [
  { name: "Bike service & repair", price: 500, note: "Oil change, brakes, chain, engine work and full checkups", img: "/images/service-repair.jpg" },
  { name: "Modification & upgrade", price: "On request", note: "Lights, exhaust, handlebars, performance upgrades", img: "/images/service-modify.jpg" },
  { name: "Accessories", price: "See shop", note: "Helmets, gloves, bags, parts and more", img: "/images/service-accessories.jpg", link: "#shop" },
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
