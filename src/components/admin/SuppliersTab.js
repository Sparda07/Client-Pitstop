"use client";
import { useCallback, useEffect, useState } from "react";
import { api, taka } from "./api";
import Panel from "./Panel";
import { printPurchase, printSupplier } from "./print";

const today = () => new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10); // Dhaka date
const day = (s) => new Date(s + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const BLANK_S = { name: "", phone: "", email: "", address: "", note: "" };

function SupplierPanel({ sup, purchases, onClose, onChanged, onNewPurchase, toast }) {
  const [f, setF] = useState(sup || BLANK_S);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const mine = sup ? purchases.filter((p) => p.supplierId === sup.id) : [];
  const T = mine.reduce((s, p) => s + p.total, 0), P = mine.reduce((s, p) => s + p.paid, 0);

  async function save(e) {
    e.preventDefault();
    try { await api(sup ? "/suppliers/" + sup.id : "/suppliers", { method: sup ? "PUT" : "POST", body: f }); toast("Supplier saved"); onChanged(); onClose(); }
    catch (err) { toast(err.message, 1); }
  }
  async function del() {
    if (!confirm("Delete supplier “" + sup.name + "”?")) return;
    try { await api("/suppliers/" + sup.id, { method: "DELETE" }); toast("Deleted"); onChanged(); onClose(); } catch (err) { toast(err.message, 1); }
  }
  return (
    <Panel title={sup ? sup.name : "New supplier"} onClose={onClose} wide>
      <form className="pform" onSubmit={save}>
        <label>Supplier name<input required value={f.name} onChange={set("name")} /></label>
        <div className="two"><label>Phone<input value={f.phone} onChange={set("phone")} /></label><label>Email<input type="email" value={f.email} onChange={set("email")} /></label></div>
        <label>Address<input value={f.address} onChange={set("address")} /></label>
        <label>Note<textarea rows={2} value={f.note} onChange={set("note")} /></label>
        <div className="btnrow"><button className="btn" type="submit">Save supplier</button>{sup && <button type="button" className="danger" onClick={del}>Delete</button>}</div>
      </form>
      {sup && (
        <>
          <h3 className="sec">Purchases from this supplier</h3>
          <p className="info2"><b>{mine.length}</b> purchases · total <b>{taka(T)}</b> · paid {taka(P)} · due <b className={T - P > 0 ? "neg" : ""}>{taka(T - P)}</b></p>
          <div className="btnrow"><button className="btn" onClick={() => onNewPurchase(sup.id)}>+ New purchase</button>
            <button className="ghost" onClick={() => printSupplier(sup, mine)}>Print supplier details</button></div>
          {mine.map((p) => (
            <div className="mini" key={p.id}>
              <div><b>{p.ref}</b> <small>{day(p.date)}</small></div>
              <p>{p.items.map((i) => i.name + (i.variant ? " (" + i.variant + ")" : "") + " × " + i.qty).join(", ")}</p>
              <div className="between"><span>{taka(p.total)} · due {taka(p.total - p.paid)}</span><button className="ghost" onClick={() => printPurchase(p, sup)}>Print</button></div>
            </div>
          ))}
        </>
      )}
    </Panel>
  );
}

function PurchasePanel({ sups, products, supplierId, onClose, onSaved, toast }) {
  const [f, setF] = useState({ supplierId: supplierId || "", date: today(), paid: "", note: "", addStock: true });
  const [rows, setRows] = useState([{ pid: "", vid: "", qty: 1, cost: "" }]);
  const [busy, setBusy] = useState(false);
  const setRow = (i, patch) => setRows(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  const total = rows.reduce((s, r) => s + (Number(r.qty) || 0) * (Number(r.cost) || 0), 0);

  function pick(i, pid) {
    const p = products.find((x) => x.id === Number(pid));
    const v = p?.variants?.[0];
    setRow(i, { pid, vid: v ? v.id : "", cost: v ? (v.cost ?? p.cost ?? "") : p ? p.cost || "" : "" });
  }
  function pickVar(i, vid) {
    const p = products.find((x) => x.id === Number(rows[i].pid)), v = p?.variants.find((x) => x.id === Number(vid));
    setRow(i, { vid, cost: v ? (v.cost ?? p.cost ?? "") : rows[i].cost });
  }
  async function save(e) {
    e.preventDefault(); setBusy(true);
    try {
      const body = { ...f, items: rows.filter((r) => r.pid).map((r) => ({ productId: Number(r.pid), variantId: Number(r.vid) || 0, qty: Number(r.qty), cost: Number(r.cost) })) };
      const r = await api("/purchases", { method: "POST", body });
      toast("Purchase " + r.ref + " saved" + (f.addStock ? ". Stock updated." : "")); onSaved();
    } catch (err) { toast(err.message, 1); }
    setBusy(false);
  }
  return (
    <Panel title="New purchase" onClose={onClose} wide>
      <form className="pform" onSubmit={save}>
        <div className="two">
          <label>Supplier<select required value={f.supplierId} onChange={(e) => setF({ ...f, supplierId: e.target.value })}><option value="">Choose…</option>{sups.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <label>Date<input type="date" required value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
        </div>
        <h3 className="sec">Items bought</h3>
        {rows.map((r, i) => {
          const p = products.find((x) => x.id === Number(r.pid));
          return (
            <div className="prow" key={i}>
              <select value={r.pid} onChange={(e) => pick(i, e.target.value)} aria-label="Product"><option value="">Product…</option>{products.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
              {p?.variants?.length ? <select value={r.vid} onChange={(e) => pickVar(i, e.target.value)} aria-label="Option">{p.variants.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}</select> : <span />}
              <input type="number" min="1" placeholder="Qty" value={r.qty} onChange={(e) => setRow(i, { qty: e.target.value })} aria-label="Quantity" />
              <input type="number" min="0" placeholder="Unit cost ৳" value={r.cost} onChange={(e) => setRow(i, { cost: e.target.value })} aria-label="Unit cost" />
              <button type="button" className="ghost" aria-label="Remove row" onClick={() => setRows(rows.length > 1 ? rows.filter((_, k) => k !== i) : rows)}>✕</button>
            </div>
          );
        })}
        <button type="button" className="ghost" onClick={() => setRows([...rows, { pid: "", vid: "", qty: 1, cost: "" }])}>+ Add another item</button>
        <div className="two">
          <label>Paid so far (৳)<input type="number" min="0" value={f.paid} placeholder="0" onChange={(e) => setF({ ...f, paid: e.target.value })} /></label>
          <label>Note<input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
        </div>
        <label className="chk"><input type="checkbox" checked={f.addStock} onChange={(e) => setF({ ...f, addStock: e.target.checked })} /> Add these items to stock and update their cost price</label>
        <p className="info2">Total: <b>{taka(total)}</b> · Due: <b>{taka(Math.max(0, total - (Number(f.paid) || 0)))}</b></p>
        <div className="btnrow"><button className="btn" type="submit" disabled={busy}>{busy ? "Saving…" : "Save purchase"}</button></div>
      </form>
    </Panel>
  );
}

export default function SuppliersTab({ products, toast, reloadProducts }) {
  const [view, setView] = useState("suppliers");
  const [sups, setSups] = useState(null);
  const [purs, setPurs] = useState(null);
  const [panel, setPanel] = useState(null); // { type: "supplier", id } | { type: "purchase", supplierId }
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    try { const [s, p] = await Promise.all([api("/suppliers"), api("/purchases")]); setSups(s); setPurs(p); } catch (e) { toast(e.message, 1); }
  }, [toast]);
  useEffect(() => { load(); }, [load]);
  if (!sups || !purs) return <p className="empty">Loading…</p>;

  const supOf = (id) => sups.find((s) => s.id === id);
  async function editPaid(p) {
    const v = prompt("Total paid to the supplier for " + p.ref + " (৳)", p.paid);
    if (v === null) return;
    try { await api("/purchases/" + p.id, { method: "PUT", body: { paid: v, note: p.note } }); toast("Payment updated"); load(); } catch (e) { toast(e.message, 1); }
  }
  async function delPurchase(p) {
    if (!confirm("Delete " + p.ref + "?" + (p.stocked ? " The stock it added will be taken back out." : ""))) return;
    try { await api("/purchases/" + p.id, { method: "DELETE" }); toast("Deleted"); load(); reloadProducts(); } catch (e) { toast(e.message, 1); }
  }
  const sRows = sups.filter((s) => (s.name + s.phone).toLowerCase().includes(q));
  const pRows = purs.filter((p) => (p.supplier + p.ref).toLowerCase().includes(q));

  return (
    <section>
      <div className="obar">
        <button className="chip" aria-pressed={view === "suppliers"} onClick={() => setView("suppliers")}>Suppliers <small>{sups.length}</small></button>
        <button className="chip" aria-pressed={view === "purchases"} onClick={() => setView("purchases")}>Purchases <small>{purs.length}</small></button>
        <input type="search" placeholder="Search…" aria-label="Search" onChange={(e) => setQ(e.target.value.trim().toLowerCase())} />
        <button className="btn" onClick={() => setPanel({ type: "supplier", id: null })}>+ Supplier</button>
        <button className="btn" onClick={() => (sups.length ? setPanel({ type: "purchase" }) : toast("Add a supplier first", 1))}>+ Purchase</button>
      </div>

      {view === "suppliers" ? (sRows.length ? (
        <div className="tblwrap"><table className="tbl click"><thead><tr><th>Supplier</th><th>Phone</th><th className="n">Purchases</th><th className="n">Total bought</th><th className="n">Paid</th><th className="n">Due</th></tr></thead><tbody>
          {sRows.map((s) => <tr key={s.id} onClick={() => setPanel({ type: "supplier", id: s.id })}><td><b>{s.name}</b></td><td>{s.phone}</td><td className="n">{s.purchases}</td><td className="n">{taka(s.total)}</td><td className="n">{taka(s.paid)}</td><td className={"n " + (s.total - s.paid > 0 ? "neg" : "")}>{taka(s.total - s.paid)}</td></tr>)}
        </tbody></table></div>
      ) : <p className="empty">No suppliers yet. Press “+ Supplier”.</p>) : (pRows.length ? (
        <div className="tblwrap"><table className="tbl"><thead><tr><th>Ref</th><th>Date</th><th>Supplier</th><th className="n">Total</th><th className="n">Paid</th><th className="n">Due</th><th></th></tr></thead><tbody>
          {pRows.map((p) => <tr key={p.id}><td><b>{p.ref}</b></td><td>{day(p.date)}</td><td>{p.supplier}</td><td className="n">{taka(p.total)}</td><td className="n">{taka(p.paid)}</td><td className={"n " + (p.total - p.paid > 0 ? "neg" : "")}>{taka(p.total - p.paid)}</td>
            <td className="acts"><button className="ghost" onClick={() => printPurchase(p, supOf(p.supplierId))}>Print</button><button className="ghost" onClick={() => editPaid(p)}>Paid</button><button className="ghost" onClick={() => delPurchase(p)}>Delete</button></td></tr>)}
        </tbody></table></div>
      ) : <p className="empty">No purchases yet.</p>)}

      {panel?.type === "supplier" && <SupplierPanel key={panel.id ?? "new"} sup={panel.id ? supOf(panel.id) : null} purchases={purs} toast={toast} onClose={() => setPanel(null)} onChanged={load} onNewPurchase={(id) => setPanel({ type: "purchase", supplierId: id })} />}
      {panel?.type === "purchase" && <PurchasePanel sups={sups} products={products} supplierId={panel.supplierId} toast={toast} onClose={() => setPanel(null)} onSaved={() => { setPanel(null); load(); reloadProducts(); }} />}
    </section>
  );
}
