"use client";
import { useEffect, useRef, useState } from "react";
import { api, taka, stock, LABEL } from "./api";

function shrink(file, done) {
  const img = new Image();
  img.onload = () => {
    const s = Math.min(1, 800 / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = img.width * s; c.height = img.height * s;
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    c.toBlob(done, "image/jpeg", 0.8);
  };
  img.src = URL.createObjectURL(file);
}

function uploadPhoto(file, toast, done) {
  if (!file || !file.type.startsWith("image/")) return toast("Please choose an image file", 1);
  shrink(file, async (blob) => {
    try { done((await api("/upload", { method: "POST", body: blob, raw: true })).url); } catch (e) { toast(e.message, 1); }
  });
}

function Drawer({ draft, onClose, onSaved, onDeleted, toast, cats }) {
  const [d, setD] = useState({
    ...draft, cost: draft.cost || "",
    variants: (draft.variants || []).map((v) => ({ id: v.id, color: v.color, version: v.version, price: v.ownPrice ?? "", cost: v.cost ?? "", qty: v.qty, img: v.img || "" })),
  });
  const [busy, setBusy] = useState(false);
  const [up, setUp] = useState(false);
  const [over, setOver] = useState(false);
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value });
  const hasVar = d.variants.length > 0;
  const setVar = (i, patch) => setD((x) => ({ ...x, variants: x.variants.map((v, k) => (k === i ? { ...v, ...patch } : v)) }));
  useEffect(() => { const k = (e) => e.key === "Escape" && onClose(); document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onClose]);

  function upload(file) { setUp(true); uploadPhoto(file, toast, (url) => setD((x) => ({ ...x, img: url }))); setTimeout(() => setUp(false), 600); }
  async function save(e) {
    e.preventDefault(); setBusy(true);
    const price = String(d.price ?? "").trim();
    const out = {
      ...d, name: d.name.trim(), category: d.category.trim(), price: price !== "" && !isNaN(price) ? Number(price) : price,
      qty: Math.max(0, Number(d.qty) || 0), cost: Math.max(0, Number(d.cost) || 0), desc: (d.desc || "").trim(),
      variants: d.variants.map((v) => ({ ...v, price: String(v.price ?? "").trim(), cost: v.cost === "" ? null : Number(v.cost), qty: Math.max(0, Number(v.qty) || 0) })),
    };
    try {
      if (out.id) await api("/products/" + out.id, { method: "PUT", body: out });
      else out.id = (await api("/products", { method: "POST", body: out })).id;
      toast("Saved. It is live on the website."); onSaved(out);
    } catch (err) { toast(err.message, 1); }
    setBusy(false);
  }
  async function del() {
    if (!confirm("Delete “" + d.name + "”? This cannot be undone.")) return;
    try { await api("/products/" + d.id, { method: "DELETE" }); onDeleted(d.id); toast("Deleted"); } catch (e) { toast(e.message, 1); }
  }

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside className="drawer open" aria-hidden="false">
        <form onSubmit={save}>
          <header><h2>{d.id ? "Edit item" : "Add item"}</h2><button type="button" className="ghost" aria-label="Close" onClick={onClose}>✕</button></header>
          <label className={"drop" + (over ? " over" : "") + (up ? " busy" : "")}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files[0]); }}>
            {d.img ? <img src={d.img} alt="" /> : null}
            <span style={d.img ? { position: "relative", background: "#000b", padding: ".2rem .6rem", borderRadius: 4, marginTop: "auto" } : undefined}>{d.img ? "Click to change photo" : "Click or drop a photo here"}</span>
            <input type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files[0])} />
          </label>
          <label>Name<input required value={d.name} onChange={set("name")} /></label>
          <div className="two">
            <label>Category<input required list="cats" value={d.category} onChange={set("category")} /></label>
            <label>Selling price (৳)<input inputMode="decimal" value={d.price} onChange={set("price")} /></label>
          </div>
          <datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist>
          <div className="two">
            <label>Cost price (৳) <small>what you paid</small><input type="number" min="0" value={d.cost} onChange={set("cost")} /></label>
            {hasVar
              ? <label>Total stock<input value={d.variants.reduce((s, v) => s + (Number(v.qty) || 0), 0)} readOnly /></label>
              : <label>Stock quantity
                  <div className="step">
                    <button type="button" onClick={() => setD({ ...d, qty: Math.max(0, (Number(d.qty) || 0) - 1) })}>−</button>
                    <input type="number" min="0" value={d.qty} onChange={set("qty")} />
                    <button type="button" onClick={() => setD({ ...d, qty: (Number(d.qty) || 0) + 1 })}>+</button>
                  </div></label>}
          </div>

          <div className="vbox">
            <h3>Options (colour, version…)</h3>
            {hasVar && <p className="hint">Each option has its own stock. Leave price or cost empty to use the product’s.</p>}
            {d.variants.map((v, i) => (
              <div className="vrow" key={v.id ?? "n" + i}>
                <label className="vphoto" title="Option photo (optional)">
                  {v.img ? <img src={v.img} alt="" /> : <span>+</span>}
                  <input type="file" accept="image/*" hidden onChange={(e) => uploadPhoto(e.target.files[0], toast, (url) => setVar(i, { img: url }))} />
                </label>
                <input placeholder="Colour" value={v.color} onChange={(e) => setVar(i, { color: e.target.value })} aria-label="Colour" />
                <input placeholder="Version" value={v.version} onChange={(e) => setVar(i, { version: e.target.value })} aria-label="Version" />
                <input placeholder="Price" inputMode="decimal" value={v.price} onChange={(e) => setVar(i, { price: e.target.value })} aria-label="Option price" />
                <input placeholder="Cost" type="number" min="0" value={v.cost} onChange={(e) => setVar(i, { cost: e.target.value })} aria-label="Option cost" />
                <input placeholder="Stock" type="number" min="0" value={v.qty} onChange={(e) => setVar(i, { qty: e.target.value })} aria-label="Option stock" />
                <button type="button" className="ghost" aria-label="Remove option" onClick={() => setD({ ...d, variants: d.variants.filter((_, k) => k !== i) })}>✕</button>
              </div>
            ))}
            <button type="button" className="ghost" onClick={() => setD({ ...d, variants: [...d.variants, { color: "", version: "", price: "", cost: "", qty: 0, img: "" }] })}>+ Add option</button>
          </div>

          <label>Description<textarea rows={4} maxLength={500} placeholder="Short details shown on the product card" value={d.desc || ""} onChange={set("desc")} /></label>
          <footer>
            <button className="btn" type="submit" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
            {d.id ? <button type="button" className="danger" onClick={del}>Delete</button> : null}
          </footer>
        </form>
      </aside>
    </>
  );
}

export default function ProductsTab({ items, setItems, toast, reload }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [status, setStatus] = useState("all");
  const [draft, setDraft] = useState(null);
  const timers = useRef({});

  const n = (s) => items.filter((p) => stock(p) === s).length;
  const cats = ["All", ...new Set(items.map((p) => p.category).filter(Boolean))];
  const list = items.filter((p) => (cat === "All" || p.category === cat) && (status === "all" || stock(p) === status) && (p.name + " " + p.category).toLowerCase().includes(q));
  const stats = [["all", items.length, "All items", "#FDBE0A"], ["in", n("in"), "In stock", "#3ecf8e"], ["low", n("low"), "Low stock", "#ff9d2e"], ["out", n("out"), "Out of stock", "#E8262B"]];

  function setQty(id, v) {
    const qty = Math.max(0, Number(v) || 0);
    setItems((all) => all.map((p) => (p.id === id ? { ...p, qty } : p)));
    clearTimeout(timers.current[id]);
    timers.current[id] = setTimeout(async () => {
      const p = items.find((x) => x.id === id); if (!p) return;
      try { await api("/products/" + id, { method: "PUT", body: { ...p, qty } }); toast("Stock saved"); } catch (e) { toast(e.message, 1); }
    }, 600);
  }
  const blank = { name: "", category: cat !== "All" ? cat : "", price: "", qty: 0, img: "", desc: "" };

  return (
    <div>
      <div className="stats">
        {stats.map(([k, v, l, c]) => <button key={k} className={"stat " + (status === k ? "on" : "")} style={{ "--c": c }} onClick={() => setStatus(status === k ? "all" : k)}><b>{v}</b><span>{l}</span></button>)}
      </div>
      <div className="bar">
        <input id="search" type="search" placeholder="Search products…" aria-label="Search products" onChange={(e) => setQ(e.target.value.trim().toLowerCase())} />
        <div className="chips">{cats.map((c) => <button key={c} className="chip" aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}</div>
        <button className="btn" onClick={() => setDraft(blank)}>+ Add item</button>
      </div>
      <div className="grid">
        {list.length ? list.map((p, i) => (
          <article className="card" key={p.id} style={{ animationDelay: Math.min(i, 12) * 25 + "ms" }}>
            <div className="thumb" onClick={() => setDraft({ ...p })}>{p.img ? <img src={p.img} alt="" loading="lazy" /> : "No photo"}<span className={"badge " + stock(p)}>{LABEL[stock(p)]}</span></div>
            <div className="body" onClick={() => setDraft({ ...p })}><small>{p.category}{p.variants?.length ? " · " + p.variants.length + " options" : ""}</small><h3>{p.name}</h3><span className="pr">{taka(p.price)}</span>{p.cost ? <small className="cst"> cost {taka(p.cost)}</small> : null}</div>
            {p.variants?.length ? <div className="qty"><span>Stock</span><b>{p.qty} in total</b></div> : <div className="qty"><span>Stock</span>
              <div className="step">
                <button aria-label="Decrease" onClick={() => setQty(p.id, (p.qty || 0) - 1)}>−</button>
                <input type="number" min="0" value={p.qty || 0} aria-label="Quantity" onChange={(e) => setQty(p.id, e.target.value)} />
                <button aria-label="Increase" onClick={() => setQty(p.id, (p.qty || 0) + 1)}>+</button>
              </div></div>}
          </article>
        )) : <p className="empty">{items.length ? "Nothing matches. Try another search or filter." : "No products yet. Press “Add item” to start."}</p>}
      </div>
      {draft && <Drawer key={draft.id ?? "new"} draft={draft} cats={cats.slice(1)} toast={toast} onClose={() => setDraft(null)}
        onSaved={() => { setDraft(null); reload(); }}
        onDeleted={(id) => { setItems((all) => all.filter((x) => x.id !== id)); setDraft(null); }} />}
    </div>
  );
}
