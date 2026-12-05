import type { Booking } from "@/modules/bookings/types";
import type { OrderStatus, PayMethod } from "@/modules/orders/types";

export interface Kpi {
  value: number;
  /** same measure for the period just before; null when that period had no sales */
  prev: number | null;
  /** one value per chart bucket */
  series: number[];
}

export interface OrderLite {
  id: number;
  orderNo: string;
  name: string;
  total: number;
  status: OrderStatus;
  pay: PayMethod;
  trx: string;
  created_at: string;
}

export interface StockAlert {
  productId: number;
  /** product name, with the option in brackets */
  name: string;
  qty: number;
}

export interface ChartPoint {
  label: string;
  sales: number;
  profit: number;
  orders: number;
}

/** Everything the admin Dashboard shows. */
export interface Dashboard {
  from: string;
  to: string;
  bucket: "day" | "week";
  kpis: { sales: Kpi; orders: Kpi; profit: Kpi; avgOrder: Kpi };
  chart: ChartPoint[];
  status: Record<OrderStatus, number>;
  topProducts: { name: string; units: number; sales: number; profit: number }[];
  pending: OrderLite[];
  recentOrders: OrderLite[];
  lowStock: StockAlert[];
  newBookings: number;
  upcomingBookings: Booking[];
  money: { stockValue: number; owedToSuppliers: number; bikesListed: number; bikesSold: number };
}
