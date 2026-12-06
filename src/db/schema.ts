// Database tables (PostgreSQL on Supabase). Same tables and columns as the original D1 schema.
// Change a table here, then run `npm run db:generate` to write the SQL migration into drizzle/.
import { sql } from "drizzle-orm";
import { boolean, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import type { BikeSpec } from "@/modules/bikes/types";
import type { OrderItem } from "@/modules/orders/types";
import type { PurchaseItem } from "@/modules/purchases/types";

/** Auto-numbered id. "By default" so copied rows can keep their old ids. */
const id = () => integer("id").primaryKey().generatedByDefaultAsIdentity();

/** UTC time of insert, read back as "YYYY-MM-DD HH:MM:SS" (whole seconds), the same text D1 used. */
const createdAt = () =>
  timestamp("created_at", { mode: "string", precision: 0 }).notNull().default(sql`(now() at time zone 'utc')`);

// RLS is on with no policies: the public Data API sees nothing. The site connects as the database owner.

export const products = pgTable("products", {
  id: id(),
  name: text("name").notNull(),
  category: text("category").notNull().default(""),
  /** number as text, or words such as "On request" */
  price: text("price").notNull().default(""),
  qty: integer("qty").notNull().default(0),
  img: text("img").notNull().default(""),
  description: text("description").notNull().default(""),
  cost: integer("cost").notNull().default(0),
  /** shown in "Featured" on the home page */
  featured: boolean("featured").notNull().default(false),
}).enableRLS();

export const variants = pgTable(
  "variants",
  {
    id: id(),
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
).enableRLS();

export const orders = pgTable(
  "orders",
  {
  id: id(),
  orderNo: text("order_no").notNull().default(""),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull().default(""),
  area: text("area").notNull(),
  district: text("district").notNull(),
  address: text("address").notNull(),
  note: text("note").notNull().default(""),
  items: jsonb("items").notNull().$type<OrderItem[]>(),
  delivery: integer("delivery").notNull().default(0),
  total: integer("total").notNull().default(0),
  pay: text("pay").notNull(),
  trx: text("trx").notNull().default(""),
  status: text("status").notNull().default("pending"),
  createdAt: createdAt(),
  },
  // Dashboard and reports filter by date and status; checkout looks up a bKash/Nagad transaction ID.
  (t) => [
    index("orders_created_at").on(t.createdAt),
    index("orders_status").on(t.status),
    index("orders_trx").on(t.trx).where(sql`${t.trx} <> ''`),
  ],
).enableRLS();

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value"),
}).enableRLS();

export const suppliers = pgTable("suppliers", {
  id: id(),
  name: text("name").notNull(),
  phone: text("phone").notNull().default(""),
  email: text("email").notNull().default(""),
  address: text("address").notNull().default(""),
  note: text("note").notNull().default(""),
  /** logo picture for the partners strip on the website */
  logo: text("logo").notNull().default(""),
  /** true = show this supplier in the partners strip */
  showOnSite: boolean("show_on_site").notNull().default(false),
  createdAt: createdAt(),
}).enableRLS();

export const purchases = pgTable(
  "purchases",
  {
    id: id(),
    ref: text("ref").notNull().default(""),
    supplierId: integer("supplier_id").notNull(),
    /** "YYYY-MM-DD" */
    date: text("date").notNull(),
    items: jsonb("items").notNull().$type<PurchaseItem[]>(),
    total: integer("total").notNull().default(0),
    paid: integer("paid").notNull().default(0),
    note: text("note").notNull().default(""),
    stocked: boolean("stocked").notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [index("purchases_supplier").on(t.supplierId)],
).enableRLS();

/** Second-hand bikes for sale (the /bikes pages). */
export const usedBikes = pgTable("used_bikes", {
  id: id(),
  title: text("title").notNull(),
  brand: text("brand").notNull().default(""),
  year: integer("year"),
  price: integer("price").notNull().default(0),
  /** odometer, km */
  odo: integer("odo").notNull().default(0),
  specs: jsonb("specs").notNull().$type<BikeSpec[]>().default(sql`'[]'::jsonb`),
  description: text("description").notNull().default(""),
  images: jsonb("images").notNull().$type<string[]>().default(sql`'[]'::jsonb`),
  contactName: text("contact_name").notNull().default(""),
  contactPhone: text("contact_phone").notNull().default(""),
  /** available | sold | hidden */
  status: text("status").notNull().default("available"),
  featured: boolean("featured").notNull().default(false),
  createdAt: createdAt(),
}).enableRLS();

/** Service bookings from the website's booking form. */
export const bookings = pgTable(
  "bookings",
  {
  id: id(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull().default(""),
  bike: text("bike").notNull().default(""),
  service: text("service").notNull(),
  /** preferred day "YYYY-MM-DD", "" = any day */
  date: text("date").notNull().default(""),
  details: text("details").notNull().default(""),
  /** new | confirmed | done | cancelled */
  status: text("status").notNull().default("new"),
  createdAt: createdAt(),
  },
  // The dashboard lists new and confirmed bookings.
  (t) => [index("bookings_status").on(t.status)],
).enableRLS();

/** Admin team: who can log in to /admin, with their role and profile. Passwords are stored hashed (see modules/staff/password.ts). */
export const staff = pgTable(
  "staff",
  {
    id: id(),
    /** login name; unique, case ignored */
    username: text("username").notNull(),
    passwordHash: text("password_hash").notNull(),
    /** super | admin */
    role: text("role").notNull().default("admin"),
    fullName: text("full_name").notNull().default(""),
    email: text("email").notNull().default(""),
    phone: text("phone").notNull().default(""),
    age: integer("age"),
    address: text("address").notNull().default(""),
    about: text("about").notNull().default(""),
    /** profile picture URL ("/img/avatar-….jpg"), "" = none */
    avatar: text("avatar").notNull().default(""),
    /** false = blocked from logging in */
    active: boolean("active").notNull().default(true),
    lastLogin: timestamp("last_login", { mode: "string", precision: 0 }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("staff_username").on(sql`lower(${t.username})`)],
).enableRLS();

export type ProductRow = typeof products.$inferSelect;
export type VariantRow = typeof variants.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
export type SupplierRow = typeof suppliers.$inferSelect;
export type PurchaseRow = typeof purchases.$inferSelect;
export type UsedBikeRow = typeof usedBikes.$inferSelect;
export type BookingRow = typeof bookings.$inferSelect;
export type StaffRow = typeof staff.$inferSelect;
