import { clean, imgOk } from "@/lib/sanitize";
import { HttpError } from "@/lib/http";

export interface SupplierInput {
  name: string;
  phone: string;
  email: string;
  address: string;
  note: string;
  /** logo picture for the partners strip on the website */
  logo: string;
  /** show this supplier in the partners strip */
  showOnSite: boolean;
}

export function parseSupplierInput(b: Record<string, unknown>): SupplierInput {
  const s = { name: clean(b.name, 120), phone: clean(b.phone, 40), email: clean(b.email, 120), address: clean(b.address, 300), note: clean(b.note, 300), logo: imgOk(String(b.logo || "").slice(0, 300)), showOnSite: !!b.showOnSite };
  if (!s.name) throw new HttpError(400, "Supplier name is required");
  return s;
}
