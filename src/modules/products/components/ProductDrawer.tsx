"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Scrim } from "@/components/admin/Panel";
import { btn, checkRow, danger, ghost, twoCols } from "@/components/admin/styles";
import { api, errorText, type Toast } from "@/modules/admin/api-client";
import { uploadPhoto } from "@/modules/media/photo-upload";
import type { AdminProduct } from "../types";
import { OptionRows, type OptionDraft } from "./OptionRows";
import { QtyStepper } from "./QtyStepper";

/** Product being edited ("new" has no id). Numbers are strings while typing. */
export interface ProductDraft {
  id?: number;
  name: string;
  category: string;
  price: number | string;
  qty: number | string;
  img: string;
  desc: string;
  cost?: number | string;
  featured?: boolean;
  variants?: AdminProduct["variants"];
}

interface Props {
  draft: ProductDraft;
  cats: string[];
  toast: Toast;
  onClose: () => void;
  onSaved: () => void;
  onDeleted: (id: number) => void;
}

/** Slide-in form to add or edit a product, its photo and its options. */
export function ProductDrawer({ draft, cats, toast, onClose, onSaved, onDeleted }: Props) {
  const [d, setD] = useState({ ...draft, cost: draft.cost || "" });
  const [options, setOptions] = useState<OptionDraft[]>(
    (draft.variants || []).map((v) => ({ id: v.id, color: v.color, version: v.version, price: v.ownPrice ?? "", cost: v.cost ?? "", qty: v.qty, img: v.img || "" })),
  );
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [over, setOver] = useState(false);
  const set = (k: keyof ProductDraft) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setD({ ...d, [k]: e.target.value });
  const hasOptions = options.length > 0;

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);

  function upload(file: File | undefined) {
    setUploading(true);
    uploadPhoto(file, toast, (url) => setD((x) => ({ ...x, img: url })));
    setTimeout(() => setUploading(false), 600);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const price = String(d.price ?? "").trim();
    const out = {
      ...d,
      name: d.name.trim(),
      category: d.category.trim(),
      price: price !== "" && !isNaN(Number(price)) ? Number(price) : price,
      qty: Math.max(0, Number(d.qty) || 0),
      cost: Math.max(0, Number(d.cost) || 0),
      desc: (d.desc || "").trim(),
      variants: options.map((v) => ({ ...v, price: String(v.price ?? "").trim(), cost: v.cost === "" ? null : Number(v.cost), qty: Math.max(0, Number(v.qty) || 0) })),
    };
    try {
      if (out.id) await api("/products/" + out.id, { method: "PUT", body: out });
      else await api("/products", { method: "POST", body: out });
      toast("Saved. It is live on the website.");
      onSaved();
    } catch (err) {
      toast(errorText(err), true);
    }
    setBusy(false);
  }

  async function remove() {
    if (!d.id || !confirm("Delete “" + d.name + "”? This cannot be undone.")) return;
    try {
      await api("/products/" + d.id, { method: "DELETE" });
      onDeleted(d.id);
      toast("Deleted");
    } catch (e) {
      toast(errorText(e), true);
    }
  }

  return (
    <>
      <Scrim onClick={onClose} />
      <aside
        aria-hidden="false"
        className="fixed top-0 right-0 bottom-0 z-30 w-[min(100%,580px)] overflow-y-auto border-l border-line bg-panel [transition:transform_.28s_cubic-bezier(.2,.8,.2,1)] max-[640px]:w-full"
      >
        <form onSubmit={save} className="grid gap-4 p-[1.2rem]">
          <header className="flex items-center justify-between">
            <h2 className="text-[1.2rem] font-medium">{d.id ? "Edit item" : "Add item"}</h2>
            <button type="button" className={ghost} aria-label="Close" onClick={onClose}>
              ✕
            </button>
          </header>
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              upload(e.dataTransfer.files[0]);
            }}
            className={`relative grid aspect-[4/3] cursor-pointer place-items-center overflow-hidden rounded-[8px] border-2 border-dashed text-center [transition:border-color_.15s] hover:border-brand hover:text-brand ${
              over ? "border-brand text-brand" : "border-line"
            } ${uploading ? "after:absolute after:inset-0 after:grid after:place-items-center after:bg-black/70 after:text-brand after:content-['Uploading…']" : ""}`}
          >
            {d.img ? <img src={d.img} alt="" className="absolute inset-0 h-full w-full object-cover" /> : null}
            <span style={d.img ? { position: "relative", background: "#000b", padding: ".2rem .6rem", borderRadius: 4, marginTop: "auto" } : undefined}>
              {d.img ? "Click to change photo" : "Click or drop a photo here"}
            </span>
            <input type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} />
          </label>
          <label>
            Name
            <input required value={d.name} onChange={set("name")} />
          </label>
          <div className={twoCols}>
            <label>
              Category
              <input required list="cats" value={d.category} onChange={set("category")} />
            </label>
            <label>
              Selling price (৳)
              <input inputMode="decimal" value={d.price} onChange={set("price")} />
            </label>
          </div>
          <datalist id="cats">
            {cats.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <div className={twoCols}>
            <label>
              Cost price (৳) <small>what you paid</small>
              <input type="number" min="0" value={d.cost} onChange={set("cost")} />
            </label>
            {hasOptions ? (
              <label>
                Total stock
                <input value={options.reduce((s, v) => s + (Number(v.qty) || 0), 0)} readOnly />
              </label>
            ) : (
              <label>
                Stock quantity
                <QtyStepper value={d.qty} onChange={(qty) => setD({ ...d, qty })} />
              </label>
            )}
          </div>
          <label className={checkRow}>
            <input type="checkbox" checked={!!d.featured} onChange={(e) => setD({ ...d, featured: e.target.checked })} /> Featured on the home page
          </label>
          <OptionRows rows={options} onChange={setOptions} toast={toast} />
          <label>
            Description
            <textarea rows={4} maxLength={500} placeholder="Short details shown on the product card" value={d.desc || ""} onChange={set("desc")} />
          </label>
          <footer className="sticky bottom-0 flex gap-[.8rem] bg-panel py-[.8rem]">
            <button className={`${btn} flex-1`} type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save changes"}
            </button>
            {d.id ? (
              <button type="button" className={danger} onClick={remove}>
                Delete
              </button>
            ) : null}
          </footer>
        </form>
      </aside>
    </>
  );
}
