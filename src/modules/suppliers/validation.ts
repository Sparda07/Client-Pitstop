import { clean } from "@/lib/sanitize";
import { HttpError } from "@/lib/http";

export interface SupplierInput {
  name: string;
  phone: string;
  email: string;
  address: string;
  note: string;
}

export function parseSupplierInput(b: Record<string, unknown>): SupplierInput {
  const s = { name: clean(b.name, 120), phone: clean(b.phone, 40), email: clean(b.email, 120), address: clean(b.address, 300), note: clean(b.note, 300) };
  if (!s.name) throw new HttpError(400, "Supplier name is required");
  return s;
}
