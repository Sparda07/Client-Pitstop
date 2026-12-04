// Database tables. Same tables and columns as the original schema.sql.
// Phase 2 (Supabase) swaps sqlite-core for pg-core here; the rest of the app keeps using these names.
import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { OrderItem } from "@/modules/orders/types";
import type { PurchaseItem } from "@/modules/purchases/types";

const createdAt = () => text("created_at").notNull().default(sql`(datetime('now'))`); // DIALECT: UTC "YYYY-MM-DD HH:MM:SS"

export const products = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  category: text("category").notNull().default(""),
  /** number as text, or words such as "On request" */
  price: text("price").notNull().default(""),
  qty: integer("qty").notNull().default(0),
  img: text("img").notNull().default(""),
  description: text("description").notNull().default(""),
  cost: integer("cost").notNull().default(0),
});

export const variants = sqliteTable(
  "variants",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    productId: integer("product_id").notNull(),
    color: text("color").notNull().default(""),
    version: text("version").notNull().default(""),
    /** empty = same price as the product */
    price: text("price").notNull().default(""),
    /** null = same cost as the product */
    cost: integer("cost"),
    qty: integer("qty").notNull().default(0),
    img: text("img").notNull().default(""),
  },
  (t) => [index("variants_product").on(t.productId)],
);

export const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderNo: text("order_no").notNull().default(""),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  area: text("area").notNull(),
  district: text("district").notNull(),
  address: text("address").notNull(),
  note: text("note").notNull().default(""),
  items: text("items", { mode: "json" }).notNull().$type<OrderItem[]>(),
  delivery: integer("delivery").notNull().default(0),
  total: integer("total").notNull().default(0),
  pay: text("pay").notNull(),
  trx: text("trx").notNull().default(""),
  status: text("status").notNull().default("pending"),
  createdAt: createdAt(),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value"),
});

export const suppliers = sqliteTable("suppliers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  phone: text("phone").notNull().default(""),
  email: text("email").notNull().default(""),
  address: text("address").notNull().default(""),
  note: text("note").notNull().default(""),
  createdAt: createdAt(),
});

export const purchases = sqliteTable(
  "purchases",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    ref: text("ref").notNull().default(""),
    supplierId: integer("supplier_id").notNull(),
    /** "YYYY-MM-DD" */
    date: text("date").notNull(),
    items: text("items", { mode: "json" }).notNull().$type<PurchaseItem[]>(),
    total: integer("total").notNull().default(0),
    paid: integer("paid").notNull().default(0),
    note: text("note").notNull().default(""),
    stocked: integer("stocked", { mode: "boolean" }).notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [index("purchases_supplier").on(t.supplierId)],
);

export type ProductRow = typeof products.$inferSelect;
export type VariantRow = typeof variants.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
export type SupplierRow = typeof suppliers.$inferSelect;
export type PurchaseRow = typeof purchases.$inferSelect;
