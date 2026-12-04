"use client";
import { useEffect, useState } from "react";
import { api, taka } from "./api";

const RANGES = [["today", "Today"], ["7d", "Last 7 days"], ["30d", "Last 30 days"], ["month", "This month"], ["year", "This year"], ["all", "All time"]];

export default function OverviewTab({ toast }) {
  const [range, setRange] = useState("month");
  const [d, setD] = useState(null);
  useEffect(() => { setD(null); api("/overview?range=" + range).then(setD).catch((e) => toast(e.message, 1)); }, [range, toast]);

  const k = d && [
    ["Total sales", taka(d.sales), `${d.orders} orders · ${d.units} items sold`, "var(--y)"],
    ["Total purchases", taka(d.purchases.total), `Paid ${taka(d.purchases.paid)}`, "var(--o)"],
    ["Net profit", taka(d.profit), `Sales − product cost · ${d.margin}% margin`, d.profit >= 0 ? "var(--g)" : "var(--r)"],
    ["Owed to suppliers", taka(d.purchases.total - d.purchases.paid), "Purchases not yet paid", "var(--r)"],
    ["Cost of items sold", taka(d.cogs), "What the sold items cost you", "#8ab4ff"],
    ["Stock value", taka(d.stockValue), "Current stock at cost price", "#8ab4ff"],
  ];
  const maxM = d ? Math.max(1, ...d.byMonth.map((m) => m.sales)) : 1;

  return (
    <section>
      <div className="obar">
        <div>{RANGES.map(([r, l]) => <button key={r} className="chip" aria-pressed={range === r} onClick={() => setRange(r)}>{l}</button>)}</div>
      </div>
      {!d ? <p className="empty">Loading…</p> : (
        <>
          <div className="kpis">{k.map(([l, v, s, c]) => <div key={l} className="kpi" style={{ "--c": c }}><span>{l}</span><b>{v}</b><small>{s}</small></div>)}</div>
          <p className="hint">Only confirmed, shipped and delivered orders count as sales. Delivery charges ({taka(d.delivery)}) are not included in sales or profit. Old orders without a saved cost use the product’s current cost.</p>

          <h3 className="sec">Profit by month</h3>
          {d.byMonth.length ? (
            <div className="tblwrap"><table className="tbl"><thead><tr><th>Month</th><th></th><th className="n">Sales</th><th className="n">Cost</th><th className="n">Profit</th></tr></thead><tbody>
              {d.byMonth.map((m) => <tr key={m.month}><td>{m.month}</td><td style={{ width: "35%" }}><div className="bar2"><i style={{ width: (m.sales / maxM) * 100 + "%" }}><u style={{ width: m.sales ? Math.max(0, m.profit / m.sales) * 100 + "%" : 0 }} /></i></div></td>
                <td className="n">{taka(m.sales)}</td><td className="n">{taka(m.cost)}</td><td className={"n " + (m.profit >= 0 ? "pos" : "neg")}>{taka(m.profit)}</td></tr>)}
            </tbody></table></div>
          ) : <p className="empty">No sales in this period.</p>}

          <h3 className="sec">Profit by product</h3>
          {d.byProduct.length ? (
            <div className="tblwrap"><table className="tbl"><thead><tr><th>Product</th><th className="n">Sold</th><th className="n">Sales</th><th className="n">Cost</th><th className="n">Profit</th><th className="n">Margin</th></tr></thead><tbody>
              {d.byProduct.map((p) => <tr key={p.name}><td>{p.name}</td><td className="n">{p.units}</td><td className="n">{taka(p.sales)}</td><td className="n">{taka(p.cost)}</td>
                <td className={"n " + (p.profit >= 0 ? "pos" : "neg")}>{taka(p.profit)}</td><td className="n">{p.sales ? Math.round((p.profit / p.sales) * 100) : 0}%</td></tr>)}
            </tbody></table></div>
          ) : <p className="empty">Nothing sold in this period.</p>}

          <h3 className="sec">Purchases by supplier</h3>
          {d.purchases.bySupplier.length ? (
            <div className="tblwrap"><table className="tbl"><thead><tr><th>Supplier</th><th className="n">Purchases</th><th className="n">Total</th><th className="n">Paid</th><th className="n">Due</th></tr></thead><tbody>
              {d.purchases.bySupplier.map((s) => <tr key={s.id}><td>{s.name}</td><td className="n">{s.purchases}</td><td className="n">{taka(s.total)}</td><td className="n">{taka(s.paid)}</td><td className={"n " + (s.total - s.paid > 0 ? "neg" : "")}>{taka(s.total - s.paid)}</td></tr>)}
              <tr className="sumrow"><td>Total</td><td></td><td className="n">{taka(d.purchases.total)}</td><td className="n">{taka(d.purchases.paid)}</td><td className="n">{taka(d.purchases.total - d.purchases.paid)}</td></tr>
            </tbody></table></div>
          ) : <p className="empty">No purchases in this period.</p>}
        </>
      )}
    </section>
  );
}
