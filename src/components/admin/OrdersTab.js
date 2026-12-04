"use client";
import { useState } from "react";
import { api, taka } from "./api";
import { printOrder } from "./print";

const STATUS = { pending: "Pending", confirmed: "Confirmed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };
const PAY = { cod: "Cash on Delivery", bkash: "bKash", nagad: "Nagad" };
const when = (s) => new Date(String(s).replace(" ", "T") + "Z").toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default function OrdersTab({ orders, setOrders, toast, reloadProducts }) {
  const [filter, setFilter] = useState("all");
  const [term, setTerm] = useState("");
  const count = (k) => orders.filter((o) => o.status === k).length;
  const chips = [["all", "All", orders.length], ...Object.entries(STATUS).map(([k, v]) => [k, v, count(k)])];
  const list = orders.filter((o) => (filter === "all" || o.status === filter) && (o.orderNo + " " + o.name + " " + o.phone).toLowerCase().includes(term));

  async function change(o, status) {
    if (status === "cancelled" && !confirm("Cancel order " + o.orderNo + "?")) return;
    try {
      await api("/orders/" + o.id, { method: "PUT", body: { status } });
      setOrders((all) => all.map((x) => (x.id === o.id ? { ...x, status } : x)));
      toast(o.orderNo + " is now " + STATUS[status]);
      reloadProducts(); // stock numbers changed
    } catch (e) { toast(e.message, 1); }
  }

  return (
    <section>
      <div className="obar">
        <input id="oSearch" type="search" placeholder="Search order no, name or phone…" aria-label="Search orders" onChange={(e) => setTerm(e.target.value.trim().toLowerCase())} />
        <div id="oChips">{chips.map(([k, v, c]) => <button key={k} className="chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>{v} <small>{c}</small></button>)}</div>
      </div>
      <div id="oList">
        {list.length ? list.map((o) => (
          <article className="ord" key={o.id}>
            <header><b>{o.orderNo}</b><span className={"ost s-" + o.status}>{STATUS[o.status] || o.status}</span><time>{when(o.created_at)}</time></header>
            <div className="ocols">
              <div><b>{o.name}</b>
                <p><a href={"tel:" + o.phone}>{o.phone}</a> · <a href={"https://wa.me/88" + o.phone} target="_blank" rel="noopener noreferrer">WhatsApp</a></p>
                <p>{o.address}, {o.district} <small>({o.area === "dhaka" ? "Inside Dhaka" : "Outside Dhaka"})</small></p>
                {o.note ? <p className="onote">Note: {o.note}</p> : null}</div>
              <div><ul>
                {o.items.map((i, k) => <li key={k}><span>{i.name}{i.variant ? " (" + i.variant + ")" : ""} × {i.qty}</span><span>{taka(i.price * i.qty)}</span></li>)}
                <li className="mut"><span>Delivery</span><span>{taka(o.delivery)}</span></li>
                <li className="tot"><span>Total</span><b>{taka(o.total)}</b></li></ul>
                <p className="opay">{PAY[o.pay] || o.pay}{o.pay !== "cod" ? <> · TrxID <b>{o.trx}</b></> : null}</p>
                {o.items.every((i) => i.cost != null) ? <p className="opay">Profit on this order: <b className="pos">{taka(o.items.reduce((s, i) => s + (i.price - i.cost) * i.qty, 0))}</b></p> : null}</div>
            </div>
            <footer><button className="ghost" onClick={() => printOrder(o)}>Print invoice</button><label>Status <select value={o.status} onChange={(e) => change(o, e.target.value)}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              <small>Confirming an order removes its items from stock. Cancelling puts them back.</small></footer>
          </article>
        )) : <p className="empty">{orders.length ? "No orders match." : "No orders yet. They will appear here."}</p>}
      </div>
    </section>
  );
}
