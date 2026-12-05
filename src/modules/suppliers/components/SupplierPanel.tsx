"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Panel } from "@/components/admin/Panel";
import { between, btn, btnRow, checkRow, danger, ghost, info, miniCard, neg, sectionTitle, twoCols } from "@/components/admin/styles";
import { formatDay } from "@/lib/dates";
import { takaAdmin as taka } from "@/lib/format";
import { api, errorText, type Toast } from "@/modules/admin/api-client";
import { printPurchase, printSupplier } from "@/modules/admin/print";
import { uploadPhoto } from "@/modules/media/photo-upload";
import type { Purchase } from "@/modules/purchases/types";
import type { Supplier } from "../types";

const BLANK = { name: "", phone: "", email: "", address: "", note: "", logo: "", showOnSite: false };

interface Props {
  sup: Supplier | null;
  purchases: Purchase[];
  toast: Toast;
  onClose: () => void;
  onChanged: () => void;
  onNewPurchase: (supplierId: number) => void;
}

/** Add/edit a supplier; for an existing one also lists its purchases. */
export function SupplierPanel({ sup, purchases, onClose, onChanged, onNewPurchase, toast }: Props) {
  const [f, setF] = useState(sup || BLANK);
  const set = (k: keyof typeof BLANK) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const mine = sup ? purchases.filter((p) => p.supplierId === sup.id) : [];
  const total = mine.reduce((s, p) => s + p.total, 0);
  const paid = mine.reduce((s, p) => s + p.paid, 0);

  async function save(e: FormEvent) {
    e.preventDefault();
    try {
      await api(sup ? "/suppliers/" + sup.id : "/suppliers", { method: sup ? "PUT" : "POST", body: f });
      toast("Supplier saved");
      onChanged();
      onClose();
    } catch (err) {
      toast(errorText(err), true);
    }
  }
  async function remove() {
    if (!sup || !confirm("Delete supplier “" + sup.name + "”?")) return;
    try {
      await api("/suppliers/" + sup.id, { method: "DELETE" });
      toast("Deleted");
      onChanged();
      onClose();
    } catch (err) {
      toast(errorText(err), true);
    }
  }

  return (
    <Panel title={sup ? sup.name : "New supplier"} onClose={onClose} wide>
      <form className="grid gap-[.9rem]" onSubmit={save}>
        <label>
          Supplier name
          <input required value={f.name} onChange={set("name")} />
        </label>
        <div className={twoCols}>
          <label>
            Phone
            <input value={f.phone} onChange={set("phone")} />
          </label>
          <label>
            Email
            <input type="email" value={f.email} onChange={set("email")} />
          </label>
        </div>
        <label>
          Address
          <input value={f.address} onChange={set("address")} />
        </label>
        <label>
          Note
          <textarea rows={2} value={f.note} onChange={set("note")} />
        </label>
        <div className="flex items-center gap-4 rounded-[8px] border border-dashed border-line p-[.8rem]">
          <label className="grid h-16 w-28 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-[8px] border border-line bg-white/95 text-[.72rem] text-black">
            {f.logo ? <img src={f.logo} alt="" className="h-full w-full object-contain p-1" /> : "+ Logo"}
            <input type="file" accept="image/*" hidden onChange={(e) => uploadPhoto(e.target.files?.[0], toast, (logo) => setF((x) => ({ ...x, logo })))} />
          </label>
          <div className="grid gap-1">
            <label className={checkRow}>
              <input type="checkbox" checked={!!f.showOnSite} onChange={(e) => setF({ ...f, showOnSite: e.target.checked })} /> Show as a partner on the website
            </label>
            <span className="text-[.75rem] text-muted">The logo slides along the partners strip on the home page.{f.logo ? " " : ""}</span>
            {f.logo ? (
              <button type="button" className={`${ghost} w-fit text-[.75rem]`} onClick={() => setF({ ...f, logo: "" })}>
                Remove logo
              </button>
            ) : null}
          </div>
        </div>
        <div className={btnRow}>
          <button className={btn} type="submit">
            Save supplier
          </button>
          {sup && (
            <button type="button" className={danger} onClick={remove}>
              Delete
            </button>
          )}
        </div>
      </form>
      {sup && (
        <>
          <h3 className={sectionTitle}>Purchases from this supplier</h3>
          <p className={info}>
              <b>{mine.length}</b> purchases · total <b>{taka(total)}</b> · paid {taka(paid)} · due <b className={total - paid > 0 ? neg : ""}>{taka(total - paid)}</b>
          </p>
          <div className={btnRow}>
            <button className={btn} onClick={() => onNewPurchase(sup.id)}>
              + New purchase
            </button>
            <button className={ghost} onClick={() => printSupplier(sup, mine)}>
              Print supplier details
            </button>
          </div>
          {mine.map((p) => (
            <div className={miniCard} key={p.id}>
              <div>
                <b>{p.ref}</b> <small>{formatDay(p.date)}</small>
              </div>
              <p>{p.items.map((i) => i.name + (i.variant ? " (" + i.variant + ")" : "") + " × " + i.qty).join(", ")}</p>
              <div className={between}>
                <span>
                  {taka(p.total)} · due {taka(p.total - p.paid)}
                </span>
                <button className={ghost} onClick={() => printPurchase(p, sup)}>
                  Print
                </button>
              </div>
            </div>
          ))}
        </>
      )}
    </Panel>
  );
}
