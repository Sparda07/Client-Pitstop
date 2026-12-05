import type { IconName } from "@/components/admin/icons";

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
] as const satisfies readonly { key: string; label: string; path: string; icon: IconName }[];

export type SectionKey = (typeof SECTIONS)[number]["key"];

export function sectionFromPath(pathname: string): SectionKey {
  const p = pathname.replace(/\/+$/, "") || "/admin";
  return SECTIONS.find((s) => s.path === p)?.key ?? "dashboard";
}

export const pathOf = (key: SectionKey): string => SECTIONS.find((s) => s.key === key)!.path;
