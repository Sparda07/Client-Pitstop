/** One line of a purchase from a supplier. */
export interface PurchaseItem {
  productId: number;
  /** 0 = product has no options */
  variantId: number;
  name: string;
  variant: string;
  qty: number;
  /** cost per unit */
  cost: number;
}

/** Purchase as returned by the API. */
export interface Purchase {
  id: number;
  /** "PU-1001" */
  ref: string;
  supplierId: number;
  /** supplier name, "(deleted)" if the supplier is gone */
  supplier: string;
  /** "YYYY-MM-DD" */
  date: string;
  items: PurchaseItem[];
  total: number;
  paid: number;
  note: string;
  /** true = this purchase added its items to stock */
  stocked: boolean;
}
