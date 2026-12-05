/** Menu links: [page path, label]. */
export const NAV_LINKS = [
  ["/", "Home"],
  ["/services", "Services"],
  ["/products", "Products"],
  ["/bikes", "Used bikes"],
  ["/about", "About us"],
  ["/contact", "Contact"],
] as const;

/** True when `path` (the page being viewed) belongs to the menu link `href`. */
export const isActiveLink = (href: string, path: string): boolean => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));

/** Spring used by the sliding highlights. */
export const SLIDE = { type: "spring", stiffness: 420, damping: 34 } as const;
