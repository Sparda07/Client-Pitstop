"use client";
import { useState } from "react";
import { taka, wa, stockOf } from "@/lib/site";
import { useCart } from "./Cart";

function Card({ p, add }) {
  const vs = p.variants || [];
  const firstOk = vs.find((v) => v.qty > 0) || vs[0];
  const [vid, setVid] = useState(firstOk ? firstOk.id : 0);
  const v = vs.find((x) => x.id === vid) || firstOk || null;
  const price = v ? v.price : p.price, qty = v ? v.qty : p.qty;
  const st = stockOf({ qty }), bike = p.category === "Bikes";
  const name = p.name + (v ? " (" + v.label + ")" : "");
  const msg = `Hi, I'm interested in: ${name}${typeof price === "number" ? " (" + taka(price) + ")" : ""}`;
  const canCart = p.id && typeof price === "number" && price > 0;
  const img = (v && v.img) || p.img;
  return (
    <article className="card" tabIndex="0">
      <div className="thumb">
        {img ? <img src={img} alt={name} loading="lazy" /> : null}
        <span className={"badge " + st.cls}>{st.text}</span>
      </div>
      <div className="info">
        <small>{p.category}</small><h3>{p.name}</h3>
        {p.desc ? <p className="desc">{p.desc}</p> : null}
        {vs.length > 0 && (
          <select className="variant" aria-label="Choose option" value={v.id} onChange={(e) => setVid(Number(e.target.value))}>
            {vs.map((x) => <option key={x.id} value={x.id} disabled={x.qty <= 0}>{x.label}{x.qty <= 0 ? " (out of stock)" : ""}</option>)}
          </select>
        )}
        <div className="row">
          <span className="price">{taka(price)}</span>
          {st.cls === "out" ? null : canCart
            ? <button className="add" onClick={() => add(p.id, v ? v.id : 0)}>Add to cart</button>
            : <a className="add" href={wa(msg)} target="_blank" rel="noopener noreferrer">{bike ? "Enquire" : "Order"}</a>}
        </div>
      </div>
    </article>
  );
}

export default function Shop() {
  const { products, add } = useCart();
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const items = products.filter((p) => p.category !== "Bikes");
  const cats = ["All", ...new Set(items.map((p) => p.category))];
  const list = items.filter((p) => (cat === "All" || p.category === cat) && (p.name + p.category).toLowerCase().includes(q));
  return (
    <>
      <input id="search" type="search" placeholder="Search helmets, gloves, oil…" aria-label="Search" onChange={(e) => { setQ(e.target.value.trim().toLowerCase()); setCat("All"); }} />
      <div className="filters">
        {cats.map((c) => <button key={c} className="chip" aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <div className="grid">
        {list.length ? list.map((p, i) => <Card key={p.id ?? "f" + i} p={p} add={add} />) : <p className="empty">No products found.</p>}
      </div>
    </>
  );
}
