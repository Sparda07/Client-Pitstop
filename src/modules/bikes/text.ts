import { taka } from "@/lib/format";
import type { UsedBike } from "./types";

/** Pre-filled WhatsApp message for someone interested in a bike. */
export function bikeWhatsAppText(bike: Pick<UsedBike, "title" | "price" | "year">, pageUrl: string): string {
  return `Hi, I'm interested in the used ${bike.title}${bike.year ? ` (${bike.year})` : ""} listed for ${taka(bike.price)}.\n${pageUrl}`;
}
