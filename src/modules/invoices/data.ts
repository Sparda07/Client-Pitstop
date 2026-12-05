// What goes on an order's invoice (pure, so it is easy to test). The order number is the invoice number.
import { MONTHS, parts } from "@/lib/calendar";
import { toDhaka } from "@/lib/dates";
import { PAY_LABEL } from "@/modules/orders/status";
import type { Order } from "@/modules/orders/types";

export type InvoiceStamp = "PAID" | "UNPAID" | "CANCELLED";

export interface InvoiceRow {
  n: number;
  item: string;
  qty: number;
  price: number;
  amount: number;
}

export interface InvoiceData {
  number: string;
  /** "5 Dec 2026" (Dhaka date of the order) */
  date: string;
  stamp: InvoiceStamp;
  billTo: string[];
  payment: string[];
  note: string;
  rows: InvoiceRow[];
  subtotal: number;
  delivery: number;
  total: number;
}

/** PAID when delivered, or when a bKash/Nagad payment was confirmed; CANCELLED; otherwise UNPAID. */
export function stampOf(o: Pick<Order, "status" | "pay">): InvoiceStamp {
  if (o.status === "cancelled") return "CANCELLED";
  if (o.status === "delivered") return "PAID";
  if (o.pay !== "cod" && (o.status === "confirmed" || o.status === "shipped")) return "PAID";
  return "UNPAID";
}

/** "5 Dec 2026" for a stored UTC timestamp, in Dhaka time. */
export function dhakaDay(createdAt: string): string {
  const [y, m, d] = parts(toDhaka(createdAt).toISOString().slice(0, 10));
  return `${d} ${MONTHS[m].slice(0, 3)} ${y}`;
}

export function invoiceData(o: Order): InvoiceData {
  const rows = o.items.map((i, k) => ({ n: k + 1, item: i.name + (i.variant ? ` (${i.variant})` : ""), qty: i.qty, price: i.price, amount: i.price * i.qty }));
  return {
    number: o.orderNo,
    date: dhakaDay(o.created_at),
    stamp: stampOf(o),
    billTo: [o.name, o.phone, o.email, `${o.address}, ${o.district}`, o.area === "dhaka" ? "Inside Dhaka" : "Outside Dhaka"].filter(Boolean),
    payment: [PAY_LABEL[o.pay] || o.pay, ...(o.pay !== "cod" && o.trx ? [`TrxID ${o.trx.toUpperCase()}`] : [])],
    note: o.note,
    rows,
    subtotal: rows.reduce((s, r) => s + r.amount, 0),
    delivery: o.delivery,
    total: o.total,
  };
}
