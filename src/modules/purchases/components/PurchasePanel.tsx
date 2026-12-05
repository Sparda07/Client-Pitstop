"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Panel } from "@/components/admin/Panel";
import { DatePicker } from "@/components/DatePicker";
import { btn, btnRow, checkRow, ghost, info, sectionTitle, select, twoCols } from "@/components/admin/styles";
import { todayDhaka } from "@/lib/dates";
import { takaAdmin as taka } from "@/lib/format";
import { api, errorText, type Toast } from "@/modules/admin/api-client";
import type { AdminProduct } from "@/modules/products/types";
import type { Supplier } from "@/modules/suppliers/types";

interface Row {
  pid: string;
  vid: string | number;
  qty: string | number;
  cost: string | number;
}
const blankRow = (): Row => ({ pid: "", vid: "", qty: 1, cost: "" });

interface Props {
  sups: Supplier[];
  products: AdminProduct[];
  supplierId?: number;
  /** start with this product in the first row (Restock from the Dashboard) */
  productId?: number;
  toast: Toast;
  onClose: () => void;
  onSaved: () => void;
}

/** New purchase: items bought from a supplier, optionally added to stock. */
export function PurchasePanel({ sups, products, supplierId, productId, onClose, onSaved, toast }: Props) {
  const [f, setF] = useState({ supplierId: supplierId ? String(supplierId) : "", date: todayDhaka(), paid: "", note: "", addStock: true });
  const [rows, setRows] = useState<Row[]>([blankRow()]);
  const [busy, setBusy] = useState(false);
  const setRow = (i: number, patch: Partial<Row>) => setRows(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  const total = rows.reduce((s, r) => s + (Number(r.qty) || 0) * (Number(r.cost) || 0), 0);

  // Picking a product (or option) fills in its current cost.
  function pickProduct(i: number, pid: string) {
    const p = products.find((x) => x.id === Number(pid));
    const v = p?.variants?.[0];
    setRow(i, { pid, vid: v ? v.id : "", cost: v ? (v.cost ?? p.cost ?? "") : p ? p.cost || "" : "" });
  }
  useEffect(() => {
    if (productId) pickProduct(0, String(productId));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the panel opens
  }, []);
  function pickOption(i: number, vid: string) {
    const p = products.find((x) => x.id === Number(rows[i].pid));
    const v = p?.variants.find((x) => x.id === Number(vid));
    setRow(i, { vid, cost: v ? (v.cost ?? p?.cost ?? "") : rows[i].cost });
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const body = {
        ...f,
        items: rows.filter((r) => r.pid).map((r) => ({ productId: Number(r.pid), variantId: Number(r.vid) || 0, qty: Number(r.qty), cost: Number(r.cost) })),
      };
      const r = await api<{ ref: string }>("/purchases", { method: "POST", body });
      toast("Purchase " + r.ref + " saved" + (f.addStock ? ". Stock updated." : ""));
      onSaved();
    } catch (err) {
      toast(errorText(err), true);
    }
    setBusy(false);
  }

  return (
    <Panel title="New purchase" onClose={onClose} wide>
      <form className="grid gap-[.9rem]" onSubmit={save}>
        <div className={twoCols}>
          <label>
            Supplier
            <select className={select} required value={f.supplierId} onChange={(e) => setF({ ...f, supplierId: e.target.value })}>
              <option value="">Choose…</option>
              {sups.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Date
            <DatePicker variant="admin" required max={todayDhaka()} value={f.date} onChange={(date) => setF({ ...f, date })} />
          </label>
        </div>
        <h3 className={sectionTitle}>Items bought</h3>
        {rows.map((r, i) => {
          const p = products.find((x) => x.id === Number(r.pid));
          return (
            <div key={i} className="grid grid-cols-[2fr_1.4fr_.7fr_1fr_auto] items-center gap-[.4rem] max-[640px]:grid-cols-[1fr_1fr] [&_input]:px-[.5rem] [&_input]:py-[.6rem]">
              <select className={select} value={r.pid} onChange={(e) => pickProduct(i, e.target.value)} aria-label="Product">
                <option value="">Product…</option>
                {products.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
              {p?.variants?.length ? (
                <select className={select} value={r.vid} onChange={(e) => pickOption(i, e.target.value)} aria-label="Option">
                  {p.variants.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
              ) : (
                <span />
              )}
              <input type="number" min="1" placeholder="Qty" value={r.qty} onChange={(e) => setRow(i, { qty: e.target.value })} aria-label="Quantity" />
              <input type="number" min="0" placeholder="Unit cost ৳" value={r.cost} onChange={(e) => setRow(i, { cost: e.target.value })} aria-label="Unit cost" />
              <button type="button" className={ghost} aria-label="Remove row" onClick={() => setRows(rows.length > 1 ? rows.filter((_, k) => k !== i) : rows)}>
                ✕
              </button>
            </div>
          );
        })}
        <button type="button" className={ghost} onClick={() => setRows([...rows, blankRow()])}>
          + Add another item
        </button>
        <div className={twoCols}>
          <label>
            Paid so far (৳)
            <input type="number" min="0" value={f.paid} placeholder="0" onChange={(e) => setF({ ...f, paid: e.target.value })} />
          </label>
          <label>
            Note
            <input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
          </label>
        </div>
        <label className={checkRow}>
          <input type="checkbox" checked={f.addStock} onChange={(e) => setF({ ...f, addStock: e.target.checked })} /> Add these items to stock and update their cost price
        </label>
        <p className={info}>
            Total: <b>{taka(total)}</b> · Due: <b>{taka(Math.max(0, total - (Number(f.paid) || 0)))}</b>
        </p>
        <div className={btnRow}>
          <button className={btn} type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save purchase"}
          </button>
        </div>
      </form>
    </Panel>
  );
}
