// Formatting helpers shared by the public site and the admin.
import { SITE } from "@/config/site";

const grouped = (n: number) => "৳" + n.toLocaleString("en-IN");

/** "৳6,500" for numbers; text prices such as "On request" are shown as they are. */
export const taka = (p: number | string): string => (typeof p === "number" ? grouped(p) : p);

/** Admin version of `taka`: an empty price reads "No price". */
export const takaAdmin = (p: number | string): string => (typeof p === "number" ? grouped(p) : p === "" ? "No price" : p);

/** "tel:+8801992855696" */
export const tel = (n: string): string => "tel:" + n.replace(/[^\d+]/g, "");

/** WhatsApp chat link to the shop with a pre-filled message. */
export const wa = (text: string): string => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

/** WhatsApp chat link to any number (01XXXXXXXXX, +880…, 880…); the shop's number when empty. */
export function waTo(phone: string, text: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("01")) digits = "88" + digits;
  return `https://wa.me/${digits || SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}

/** "18,500 km" */
export const km = (n: number): string => n.toLocaleString("en-IN") + " km";

export type StockLevel = "in" | "low" | "out";

const level = (qty: unknown, lowAt: number): StockLevel => {
  const n = Number(qty) || 0;
  return n <= 0 ? "out" : n <= lowAt ? "low" : "in";
};

const PUBLIC_STOCK_TEXT: Record<StockLevel, string> = { in: "In stock", low: "Only few left", out: "Out of stock" };

/** Stock badge for the public site. */
export const stockOf = (p: { qty: unknown }): { cls: StockLevel; text: string } => {
  const cls = level(p.qty, SITE.lowStockAt);
  return { cls, text: PUBLIC_STOCK_TEXT[cls] };
};

/** "Low stock" in the admin at or below this number. */
export const LOW_STOCK_AT = 5;
export const STOCK_LABEL: Record<StockLevel, string> = { in: "In stock", low: "Low stock", out: "Out of stock" };

/** Stock level for the admin. */
export const adminStock = (p: { qty: unknown }): StockLevel => level(p.qty, LOW_STOCK_AT);
