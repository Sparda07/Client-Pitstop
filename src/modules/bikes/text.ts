import { taka } from "@/lib/format";
import type { UsedBike } from "./types";

type BikeInfo = Pick<UsedBike, "title" | "price" | "year">;

/** What an email enquiry about a bike is about, e.g. "Used bike: Yamaha R15 V3 (2021) – ৳3,25,000". */
export const bikeEnquiryTopic = (bike: BikeInfo): string => `Used bike: ${bike.title}${bike.year ? ` (${bike.year})` : ""} – ${taka(bike.price)}`;

/** Pre-filled message for someone interested in a bike. */
export const bikeEnquiryText = (bike: BikeInfo): string =>
  `Hi, I'm interested in the used ${bike.title}${bike.year ? ` (${bike.year})` : ""} listed for ${taka(bike.price)}. Is it still available?`;
