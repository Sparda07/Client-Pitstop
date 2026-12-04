/** Shop settings, editable in the admin and read by the checkout. */
export interface Settings {
  deliveryDhaka: number;
  deliveryOutside: number;
  /** cash on delivery allowed */
  cod: boolean;
  /** bKash number, "" = bKash hidden */
  bkash: string;
  /** Nagad number, "" = Nagad hidden */
  nagad: string;
}

export const DEFAULT_SETTINGS: Settings = { deliveryDhaka: 60, deliveryOutside: 120, cod: true, bkash: "", nagad: "" };
