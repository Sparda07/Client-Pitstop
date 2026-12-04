import { getDb } from "@/db/client";
import { listOrders } from "@/modules/orders/repository";
import type { Customer } from "./types";

/** Customers built from orders, grouped by mobile number. The newest order gives the current name/address. */
export async function listCustomers(): Promise<Customer[]> {
  const byPhone = new Map<string, Customer>();
  for (const o of await listOrders(await getDb())) {
    let c = byPhone.get(o.phone);
    if (!c) {
      c = { phone: o.phone, name: o.name, address: o.address, district: o.district, area: o.area, last: o.created_at, first: o.created_at, orders: [], spent: 0, count: 0 };
      byPhone.set(o.phone, c);
    }
    c.orders.push(o);
    c.first = o.created_at;
    if (o.status !== "cancelled") {
      c.spent += o.total;
      c.count++;
    }
  }
  return [...byPhone.values()];
}
