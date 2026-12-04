import { ORDER_STATUSES, type OrderStatus } from "./types";

/** Statuses where the order's items have left the stock (and count as sales). */
export const TAKES_STOCK = new Set<string>(["confirmed", "shipped", "delivered"]);

export const isOrderStatus = (s: unknown): s is OrderStatus => ORDER_STATUSES.includes(s as OrderStatus);

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending", confirmed: "Confirmed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled",
};

export const PAY_LABEL: Record<string, string> = { cod: "Cash on Delivery", bkash: "bKash", nagad: "Nagad" };
