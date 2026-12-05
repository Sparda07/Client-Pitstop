export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type PayMethod = "cod" | "bkash" | "nagad";
export type DeliveryArea = "dhaka" | "outside";

/** One line of an order, saved with the price and cost at the time of the order. */
export interface OrderItem {
  id: number;
  /** 0 = product has no options */
  variantId: number;
  name: string;
  /** option label, "" when none */
  variant: string;
  price: number;
  /** missing on very old orders */
  cost?: number;
  qty: number;
}

/** Order as returned by the API. */
export interface Order {
  id: number;
  orderNo: string;
  name: string;
  phone: string;
  /** customer email for confirmations ("" on orders from before email was asked) */
  email: string;
  area: DeliveryArea;
  district: string;
  address: string;
  note: string;
  items: OrderItem[];
  delivery: number;
  total: number;
  pay: PayMethod;
  trx: string;
  status: OrderStatus;
  /** UTC, "YYYY-MM-DD HH:MM:SS" */
  created_at: string;
}
