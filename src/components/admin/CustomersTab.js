"use client";
import { useEffect, useState } from "react";
import { api, taka } from "./api";
import Panel from "./Panel";
import { printOrder, printCustomer } from "./print";

const ST = { pending: "Pending", confirmed: "Confirmed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };
const day = (s) => new Date(String(s).replace(" ", "T") + "Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function CustomersTab({ toast }) {
  const [list, setList] = useState(null);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(null);
  useEffect(() => { api("/customers").then(setList).catch((e) => toast(e.message, 1)); }, [toast]);
  if (!list) return <p className="empty">Loading…</p>;
  const rows = list.filter((c) => (c.name + c.phone + c.district).toLowerCase().includes(q));
  const c = sel && list.find((x) => x.phone === sel);

  return (
    <section>
      <div className="obar">
        <input type="search" placeholder="Search name or phone…" aria-label="Search customers" onChange={(e) => setQ(e.target.value.trim().toLowerCase())} />
        <span className="hint">{list.length} customers</span>
      </div>
      {rows.length ? (
        <div className="tblwrap"><table className="tbl click"><thead><tr><th>Customer</th><th>Phone</th><th>Area</th><th className="n">Orders</th><th className="n">Total spent</th><th>Last order</th></tr></thead><tbody>
          {rows.map((x) => <tr key={x.phone} onClick={() => setSel(x.phone)}><td><b>{x.name}</b></td><td>{x.phone}</td><td>{x.district}</td><td className="n">{x.count}</td><td className="n">{taka(x.spent)}</td><td>{day(x.last)}</td></tr>)}
        </tbody></table></div>
      ) : <p className="empty">{list.length ? "No customers match." : "Customers appear here after their first order."}</p>}

      {c && (
        <Panel title={c.name} onClose={() => setSel(null)} wide>
          <div className="info2">
            <p><a href={"tel:" + c.phone}>{c.phone}</a> · <a href={"https://wa.me/88" + c.phone} target="_blank" rel="noopener noreferrer">WhatsApp</a></p>
            <p>{c.address}, {c.district} <small>({c.area === "dhaka" ? "Inside Dhaka" : "Outside Dhaka"})</small></p>
            <p><b>{c.count}</b> orders · <b>{taka(c.spent)}</b> total · customer since {day(c.first)}</p>
          </div>
          <div className="btnrow"><button className="btn" onClick={() => printCustomer(c)}>Print customer sheet</button></div>
          <h3 className="sec">Orders</h3>
          {c.orders.map((o) => (
            <div className="mini" key={o.id}>
              <div><b>{o.orderNo}</b> <span className={"ost s-" + o.status}>{ST[o.status] || o.status}</span> <small>{day(o.created_at)}</small></div>
              <p>{o.items.map((i) => i.name + (i.variant ? " (" + i.variant + ")" : "") + " × " + i.qty).join(", ")}</p>
              <div className="between"><b>{taka(o.total)}</b><button className="ghost" onClick={() => printOrder(o)}>Print invoice</button></div>
            </div>
          ))}
        </Panel>
      )}
    </section>
  );
}
