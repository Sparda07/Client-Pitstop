import type { Range } from "@/lib/dates";

export interface ProfitRow {
  sales: number;
  cost: number;
  profit: number;
}

export interface MonthRow extends ProfitRow {
  /** "YYYY-MM" */
  month: string;
}

export interface ProductProfitRow extends ProfitRow {
  name: string;
  units: number;
}

export interface SupplierPurchaseRow {
  id: number;
  name: string;
  purchases: number;
  total: number;
  paid: number;
}

/** Profit report for the admin Overview tab. */
export interface Overview {
  range: Range | string;
  sales: number;
  /** cost of the items sold */
  cogs: number;
  delivery: number;
  profit: number;
  /** percent, one decimal */
  margin: number;
  units: number;
  orders: number;
  /** number of orders per status */
  status: Record<string, number>;
  /** current stock at cost price */
  stockValue: number;
  purchases: { total: number; paid: number; bySupplier: SupplierPurchaseRow[] };
  byProduct: ProductProfitRow[];
  byMonth: MonthRow[];
}
