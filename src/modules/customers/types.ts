import type { DeliveryArea, Order } from "@/modules/orders/types";

/** A customer is everyone who ordered with the same mobile number. */
export interface Customer {
  phone: string;
  /** name/address from the newest order */
  name: string;
  address: string;
  district: string;
  area: DeliveryArea;
  /** newest order time */
  last: string;
  /** first order time */
  first: string;
  /** newest first */
  orders: Order[];
  /** total of orders that are not cancelled */
  spent: number;
  /** number of orders that are not cancelled */
  count: number;
}
