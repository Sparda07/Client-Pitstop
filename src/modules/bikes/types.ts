/** One line of a bike's spec sheet, e.g. { label: "Engine", value: "155 cc" }. */
export interface BikeSpec {
  label: string;
  value: string;
}

export const BIKE_STATUSES = ["available", "sold", "hidden"] as const;
/** available = shown and for sale; sold = shown with a "Sold" badge; hidden = only in the admin. */
export type BikeStatus = (typeof BIKE_STATUSES)[number];

/** A second-hand bike listing as the API returns it. */
export interface UsedBike {
  id: number;
  /** e.g. "Yamaha R15 V3" */
  title: string;
  brand: string;
  /** model year, null when unknown */
  year: number | null;
  /** asking price in taka */
  price: number;
  /** odometer reading in km */
  odo: number;
  specs: BikeSpec[];
  description: string;
  /** photo URLs, first one is the cover */
  images: string[];
  /** who to contact; empty = the shop's own phone */
  contactName: string;
  contactPhone: string;
  status: BikeStatus;
  featured: boolean;
  created_at: string;
}
