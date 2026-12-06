import type { IconName } from "@/components/admin/icons";
import type { Role } from "@/modules/staff/types";

interface SectionDef {
  key: string;
  label: string;
  path: string;
  icon: IconName;
  /** shown to super admins only */
  superOnly?: boolean;
}

/** The admin's sections, in sidebar order. Each has its own URL. */
export const SECTIONS = [
  { key: "dashboard", label: "Dashboard", path: "/admin", icon: "dashboard" },
  { key: "orders", label: "Orders", path: "/admin/orders", icon: "orders" },
  { key: "bookings", label: "Bookings", path: "/admin/bookings", icon: "bookings" },
  { key: "products", label: "Products", path: "/admin/products", icon: "products" },
  { key: "bikes", label: "Used bikes", path: "/admin/bikes", icon: "bikes" },
  { key: "customers", label: "Customers", path: "/admin/customers", icon: "customers" },
  { key: "suppliers", label: "Suppliers", path: "/admin/suppliers", icon: "suppliers" },
  { key: "reports", label: "Reports", path: "/admin/reports", icon: "overview" },
  { key: "settings", label: "Settings", path: "/admin/settings", icon: "settings" },
  { key: "team", label: "Team", path: "/admin/team", icon: "team", superOnly: true },
  { key: "profile", label: "My profile", path: "/admin/profile", icon: "profile" },
] as const satisfies readonly SectionDef[];

export type SectionKey = (typeof SECTIONS)[number]["key"];

/** The sections this role may open. */
export const sectionsFor = (role: Role) => SECTIONS.filter((s) => role === "super" || !("superOnly" in s && s.superOnly));

export function sectionFromPath(pathname: string): SectionKey {
  const p = pathname.replace(/\/+$/, "") || "/admin";
  return SECTIONS.find((s) => s.path === p)?.key ?? "dashboard";
}

export const pathOf = (key: SectionKey): string => SECTIONS.find((s) => s.key === key)!.path;
