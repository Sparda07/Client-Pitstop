"use client";

import { ghost } from "@/components/admin/styles";
import type { Toast } from "@/modules/admin/api-client";
import { uploadPhoto } from "@/modules/media/photo-upload";

/** An option row in the edit form (strings while typing). */
export interface OptionDraft {
  id?: number;
  color: string;
  version: string;
  price: string;
  cost: string | number;
  qty: string | number;
  img: string;
}

export const blankOption = (): OptionDraft => ({ color: "", version: "", price: "", cost: "", qty: 0, img: "" });

const cell = "px-[.45rem] py-2 text-[.82rem]";

/** Colour / version / price / cost / stock rows of a product. */
export function OptionRows({ rows, onChange, toast }: { rows: OptionDraft[]; onChange: (rows: OptionDraft[]) => void; toast: Toast }) {
  const patch = (i: number, p: Partial<OptionDraft>) => onChange(rows.map((v, k) => (k === i ? { ...v, ...p } : v)));
  return (
    <div className="grid gap-[.6rem] rounded-[8px] border border-dashed border-line p-[.8rem]">
      <h3 className="text-[.8rem] font-medium text-muted">Options (colour, version…)</h3>
      {rows.length > 0 && <p className="mt-[.3rem] mb-4 text-[.8rem] text-muted">Each option has its own stock. Leave price or cost empty to use the product’s.</p>}
      {rows.map((v, i) => (
        <div key={v.id ?? "n" + i} className="grid grid-cols-[40px_1fr_1fr_.9fr_.9fr_.8fr_auto] items-center gap-[.35rem] max-[640px]:grid-cols-[40px_1fr_1fr]">
          <label
            title="Option photo (optional)"
            className="grid h-10 w-10 cursor-pointer place-items-center overflow-hidden rounded-[6px] border border-line bg-raised text-muted"
          >
            {v.img ? <img src={v.img} alt="" className="h-full w-full object-cover" /> : <span>+</span>}
            <input type="file" accept="image/*" hidden onChange={(e) => uploadPhoto(e.target.files?.[0], toast, (url) => patch(i, { img: url }))} />
          </label>
          <input className={cell} placeholder="Colour" value={v.color} onChange={(e) => patch(i, { color: e.target.value })} aria-label="Colour" />
          <input className={cell} placeholder="Version" value={v.version} onChange={(e) => patch(i, { version: e.target.value })} aria-label="Version" />
          <input className={cell} placeholder="Price" inputMode="decimal" value={v.price} onChange={(e) => patch(i, { price: e.target.value })} aria-label="Option price" />
          <input className={cell} placeholder="Cost" type="number" min="0" value={v.cost} onChange={(e) => patch(i, { cost: e.target.value })} aria-label="Option cost" />
          <input className={cell} placeholder="Stock" type="number" min="0" value={v.qty} onChange={(e) => patch(i, { qty: e.target.value })} aria-label="Option stock" />
          <button type="button" className={ghost} aria-label="Remove option" onClick={() => onChange(rows.filter((_, k) => k !== i))}>
            ✕
          </button>
        </div>
      ))}
      <button type="button" className={ghost} onClick={() => onChange([...rows, blankOption()])}>
        + Add option
      </button>
    </div>
  );
}
