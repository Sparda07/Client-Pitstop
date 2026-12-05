/** Menu links: [section id on the home page, label]. */
export const NAV_LINKS = [
  ["home", "Home"],
  ["services", "Services"],
  ["shop", "Products"],
  ["about", "About us"],
  ["contact", "Contact"],
] as const;

export const NAV_IDS = NAV_LINKS.map(([id]) => id) as string[];

/** Spring used by the sliding highlights. */
export const SLIDE = { type: "spring", stiffness: 420, damping: 34 } as const;
