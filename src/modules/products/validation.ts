import { clean, count, imgOk, money, toId } from "@/lib/sanitize";

export interface ProductInput {
  name: string;
  category: string;
  price: string;
  qty: number;
  img: string;
  description: string;
  cost: number;
  featured: boolean;
}

export interface VariantInput {
  /** 0 = new option */
  id: number;
  color: string;
  version: string;
  price: string;
  cost: number | null;
  qty: number;
  img: string;
}

type Body = Record<string, unknown>;

const photo = (v: unknown) => imgOk(String(v || "").slice(0, 300));

export function parseProductInput(b: Body): ProductInput {
  return {
    name: clean(b.name, 120),
    category: clean(b.category, 60),
    price: clean(b.price, 40),
    qty: count(b.qty),
    img: photo(b.img),
    description: clean(b.desc, 500),
    cost: money(b.cost),
    featured: !!b.featured,
  };
}

/** Up to 60 options; an option needs a colour or a version. */
export function parseVariantInputs(arr: unknown): VariantInput[] {
  return (Array.isArray(arr) ? (arr as Body[]).slice(0, 60) : [])
    .map((v) => ({
      id: toId(v.id),
      color: clean(v.color, 40),
      version: clean(v.version, 40),
      price: clean(v.price, 40),
      cost: v.cost === "" || v.cost == null ? null : money(v.cost),
      qty: count(v.qty),
      img: photo(v.img),
    }))
    .filter((v) => v.color || v.version);
}
