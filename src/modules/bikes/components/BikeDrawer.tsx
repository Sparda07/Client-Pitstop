"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Scrim } from "@/components/admin/Panel";
import { btn, checkRow, danger, ghost, select, twoCols } from "@/components/admin/styles";
import { SITE } from "@/config/site";
import { api, errorText, type Toast } from "@/modules/admin/api-client";
import { uploadPhoto } from "@/modules/media/photo-upload";
import { BIKE_STATUSES, type BikeSpec, type UsedBike } from "../types";

/** A bike being edited; numbers are strings while typing. */
export type BikeDraft = Omit<UsedBike, "id" | "created_at" | "year" | "price" | "odo"> & {
  id?: number;
  year: string | number;
  price: string | number;
  odo: string | number;
};

export const blankBike = (): BikeDraft => ({
  title: "", brand: "", year: "", price: "", odo: "", specs: [{ label: "Engine", value: "" }], description: "", images: [],
  contactName: "", contactPhone: "", status: "available", featured: false,
});

const SPEC_SUGGESTIONS = ["Engine", "Mileage", "Colour", "Registration", "Owners", "Condition", "Tax token", "Fitness", "Brakes", "Tyres"];
const STATUS_TEXT = { available: "Available (for sale)", sold: "Sold (still shown)", hidden: "Hidden (not on the website)" };

/** Slide-in form to add or edit a used bike: photos, details, specs and contact. */
export function BikeDrawer({ draft, toast, onClose, onSaved }: { draft: BikeDraft; toast: Toast; onClose: () => void; onSaved: () => void }) {
  const [d, setD] = useState<BikeDraft>(draft);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(0);
  const set = <K extends keyof BikeDraft>(k: K, v: BikeDraft[K]) => setD((x) => ({ ...x, [k]: v }));
  const setSpec = (i: number, p: Partial<BikeSpec>) => set("specs", d.specs.map((s, k) => (k === i ? { ...s, ...p } : s)));

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);

  function addPhotos(files: FileList | null) {
    for (const file of Array.from(files ?? []).slice(0, 12 - d.images.length)) {
      setUploading((n) => n + 1);
      uploadPhoto(file, toast, (url) => setD((x) => ({ ...x, images: [...x.images, url].slice(0, 12) })));
      setTimeout(() => setUploading((n) => Math.max(0, n - 1)), 900);
    }
  }
  const makeCover = (i: number) => set("images", [d.images[i], ...d.images.filter((_, k) => k !== i)]);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (d.id) await api("/bikes/" + d.id, { method: "PUT", body: d });
      else await api("/bikes", { method: "POST", body: d });
      toast(d.status === "hidden" ? "Saved (hidden from the website)." : "Saved. It is live on the website.");
      onSaved();
    } catch (err) {
      toast(errorText(err), true);
    }
    setBusy(false);
  }
  async function remove() {
    if (!d.id || !confirm("Delete “" + d.title + "”? This cannot be undone.")) return;
    try {
      await api("/bikes/" + d.id, { method: "DELETE" });
      toast("Deleted");
      onSaved();
    } catch (err) {
      toast(errorText(err), true);
    }
  }

  return (
    <>
      <Scrim onClick={onClose} />
      <aside className="fixed top-0 right-0 bottom-0 z-30 w-[min(100%,620px)] animate-[slidein_.2s] overflow-y-auto border-l border-line bg-panel">
        <form onSubmit={save} className="grid gap-4 p-[1.2rem]">
          <header className="flex items-center justify-between">
            <h2 className="text-[1.2rem] font-medium">{d.id ? "Edit bike" : "Add a used bike"}</h2>
            <button type="button" className={ghost} aria-label="Close" onClick={onClose}>
              ✕
            </button>
          </header>

          <div>
            <p className="mb-2 text-[.8rem] text-muted">Photos (up to 12). The first one is the cover – click ★ to make a photo the cover.</p>
            <div className="grid grid-cols-4 gap-2 max-[480px]:grid-cols-3">
              {d.images.map((src, i) => (
                <div key={src + i} className={`group relative aspect-square overflow-hidden rounded-[10px] border-2 ${i === 0 ? "border-brand" : "border-line"}`}>
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/70 p-1">
                    <button type="button" title="Make cover" onClick={() => makeCover(i)} className={`cursor-pointer border-0 bg-transparent px-1 ${i === 0 ? "text-brand" : "text-ink hover:text-brand"}`}>
                      ★
                    </button>
                    <button type="button" title="Remove photo" onClick={() => set("images", d.images.filter((_, k) => k !== i))} className="cursor-pointer border-0 bg-transparent px-1 text-ink hover:text-danger">
                      ✕
                    </button>
                  </div>
                </div>
              ))}
              {d.images.length < 12 ? (
                <label className="grid aspect-square cursor-pointer place-items-center rounded-[10px] border-2 border-dashed border-line text-center text-[.78rem] transition-colors hover:border-brand hover:text-brand">
                  {uploading ? "Uploading…" : "+ Add photos"}
                  <input type="file" accept="image/*" multiple hidden onChange={(e) => addPhotos(e.target.files)} />
                </label>
              ) : null}
            </div>
          </div>

          <label>
            Bike name (brand + model)
            <input required placeholder="e.g. Yamaha R15 V3" value={d.title} onChange={(e) => set("title", e.target.value)} />
          </label>
          <div className={twoCols}>
            <label>
              Brand
              <input placeholder="e.g. Yamaha" value={d.brand} onChange={(e) => set("brand", e.target.value)} />
            </label>
            <label>
              Model year
              <input type="number" min="1950" placeholder="e.g. 2021" value={d.year} onChange={(e) => set("year", e.target.value)} />
            </label>
          </div>
          <div className={twoCols}>
            <label>
              Current price (৳)
              <input type="number" min="0" required value={d.price} onChange={(e) => set("price", e.target.value)} />
            </label>
            <label>
              ODO (km)
              <input type="number" min="0" required value={d.odo} onChange={(e) => set("odo", e.target.value)} />
            </label>
          </div>
          <div className={twoCols}>
            <label>
              Status
              <select className={select} value={d.status} onChange={(e) => set("status", e.target.value as BikeDraft["status"])}>
                {BIKE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_TEXT[s]}
                  </option>
                ))}
              </select>
            </label>
            <label className={`${checkRow} self-end pb-2`}>
              <input type="checkbox" checked={d.featured} onChange={(e) => set("featured", e.target.checked)} /> Featured (shown first)
            </label>
          </div>

          <div className="grid gap-2 rounded-[8px] border border-dashed border-line p-[.8rem]">
            <h3 className="text-[.8rem] font-medium text-muted">Specifications</h3>
            <datalist id="spec-labels">
              {SPEC_SUGGESTIONS.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
            {d.specs.map((s, i) => (
              <div key={i} className="grid grid-cols-[1fr_1.4fr_auto] items-center gap-2">
                <input list="spec-labels" className="text-[.85rem]" placeholder="e.g. Engine" aria-label="Spec name" value={s.label} onChange={(e) => setSpec(i, { label: e.target.value })} />
                <input className="text-[.85rem]" placeholder="e.g. 155 cc" aria-label="Spec value" value={s.value} onChange={(e) => setSpec(i, { value: e.target.value })} />
                <button type="button" className={ghost} aria-label="Remove spec" onClick={() => set("specs", d.specs.filter((_, k) => k !== i))}>
                  ✕
                </button>
              </div>
            ))}
            <button type="button" className={ghost} onClick={() => set("specs", [...d.specs, { label: "", value: "" }])}>
              + Add spec
            </button>
          </div>

          <label>
            Description
            <textarea rows={4} maxLength={3000} placeholder="Condition, service history, papers…" value={d.description} onChange={(e) => set("description", e.target.value)} />
          </label>
          <div className={twoCols}>
            <label>
              Contact name
              <input placeholder={SITE.name} value={d.contactName} onChange={(e) => set("contactName", e.target.value)} />
            </label>
            <label>
              Contact phone
              <input inputMode="tel" placeholder={SITE.phone1} value={d.contactPhone} onChange={(e) => set("contactPhone", e.target.value)} />
            </label>
          </div>
          <p className="-mt-2 text-[.78rem] text-muted">Leave contact empty to use the shop&apos;s own name and phone.</p>

          <footer className="sticky bottom-0 flex gap-[.8rem] bg-panel py-[.8rem]">
            <button className={`${btn} flex-1`} type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save bike"}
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
