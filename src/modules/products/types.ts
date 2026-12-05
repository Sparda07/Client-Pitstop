/** Product option as shown on the public site (never includes cost). */
export interface PublicVariant {
  id: number;
  color: string;
  version: string;
  /** "Red · XL" */
  label: string;
  /** own price, or the product's price when the option has none */
  price: number | string;
  qty: number;
  img: string;
}

/** Product as shown on the public site. `id` is missing only for the offline fallback list. */
export interface PublicProduct {
  id?: number;
  name: string;
  category: string;
  /** number = can be bought online; text such as "On request" = enquire only */
  price: number | string;
  /** total stock (sum of options when the product has options) */
  qty: number;
  img: string;
  desc?: string;
  /** shown in "Featured" on the home page */
  featured?: boolean;
  variants?: PublicVariant[];
}

/** Product option as the admin sees it. */
export interface AdminVariant extends PublicVariant {
  /** price typed in the admin, "" = same as product */
  ownPrice: string;
  /** null = same cost as product */
  cost: number | null;
}

/** Product as the admin sees it (includes cost prices). */
export interface AdminProduct {
  id: number;
  name: string;
  category: string;
  price: number | string;
  qty: number;
  img: string;
  desc: string;
  cost: number;
  featured: boolean;
  variants: AdminVariant[];
}
