/** Supplier with purchase totals, as returned by the API. */
export interface Supplier {
  id: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  note: string;
  logo: string;
  showOnSite: boolean;
  created_at: string;
  /** number of purchases */
  purchases: number;
  total: number;
  paid: number;
}
