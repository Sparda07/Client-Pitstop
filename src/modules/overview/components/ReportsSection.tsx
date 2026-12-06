"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { barChip, empty, hint, neg, pos, sectionTitle, toolbar } from "@/components/admin/styles";
import { Table, Td, Th } from "@/components/admin/Table";
import { takaAdmin as taka } from "@/lib/format";
import { CardsSkeleton } from "@/components/admin/Skeleton";
import { api, errorText, peek, type Toast } from "@/modules/admin/api-client";
import type { Overview } from "../types";

const RANGES = [
  ["today", "Today"],
  ["7d", "Last 7 days"],
  ["30d", "Last 30 days"],
  ["month", "This month"],
  ["year", "This year"],
  ["all", "All time"],
];

const BLUE = "#8ab4ff";

/** Sales, profit, purchases and stock value for a chosen period. */
export function ReportsSection({ toast }: { toast: Toast }) {
  const [range, setRange] = useState("month");
  const [d, setD] = useState<Overview | null>(() => peek<Overview>("/overview?range=month") ?? null);
  useEffect(() => {
    setD(peek<Overview>("/overview?range=" + range) ?? null);
    api<Overview>("/overview?range=" + range)
      .then(setD)
      .catch((e) => toast(errorText(e), true));
  }, [range, toast]);

  const kpis = d && [
    ["Total sales", taka(d.sales), `${d.orders} orders · ${d.units} items sold`, "var(--color-brand)"],
    ["Total purchases", taka(d.purchases.total), `Paid ${taka(d.purchases.paid)}`, "var(--color-warn)"],
    ["Net profit", taka(d.profit), `Sales − product cost · ${d.margin}% margin`, d.profit >= 0 ? "var(--color-success)" : "var(--color-danger)"],
    ["Owed to suppliers", taka(d.purchases.total - d.purchases.paid), "Purchases not yet paid", "var(--color-danger)"],
    ["Cost of items sold", taka(d.cogs), "What the sold items cost you", BLUE],
    ["Stock value", taka(d.stockValue), "Current stock at cost price", BLUE],
  ];
  const maxMonth = d ? Math.max(1, ...d.byMonth.map((m) => m.sales)) : 1;
  const signed = (n: number) => (n >= 0 ? pos : neg);

  return (
    <section>
      <div className={toolbar}>
        <div>
          {RANGES.map(([r, l]) => (
            <button key={r} className={barChip} aria-pressed={range === r} onClick={() => setRange(r)}>
              {l}
            </button>
          ))}
        </div>
      </div>
      {!d || !kpis ? (
        <CardsSkeleton />
      ) : (
        <>
          <div className="mb-[.8rem] grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-[.8rem]">
            {kpis.map(([label, value, sub, color]) => (
              <div
                key={label}
                style={{ "--c": color } as CSSProperties}
                className="grid gap-[.15rem] rounded-[8px] border border-l-[3px] border-line border-l-(--c) bg-panel px-4 py-[.9rem]"
              >
                <span className="text-[.8rem] text-muted">{label}</span>
                <b className="text-[1.6rem] leading-[1.15] font-semibold">{value}</b>
                <small className="text-[.75rem] text-muted">{sub}</small>
              </div>
            ))}
          </div>
          <p className={hint}>
            Only confirmed, shipped and delivered orders count as sales. Delivery charges ({taka(d.delivery)}) are not included in sales or profit. Old orders
            without a saved cost use the product’s current cost.
          </p>

          <h3 className={sectionTitle}>Profit by month</h3>
          {d.byMonth.length ? (
            <Table head={<><Th>Month</Th><Th></Th><Th num>Sales</Th><Th num>Cost</Th><Th num>Profit</Th></>}>
              {d.byMonth.map((m) => (
                <tr key={m.month}>
                  <Td>{m.month}</Td>
                  <Td style={{ width: "35%" }}>
                    <div className="h-2 overflow-hidden rounded-[4px] bg-[#222]">
                      <i className="block h-full rounded-[4px] bg-[#8ab4ff55]" style={{ width: (m.sales / maxMonth) * 100 + "%" }}>
                        <u className="block h-full bg-success no-underline" style={{ width: m.sales ? Math.max(0, m.profit / m.sales) * 100 + "%" : 0 }} />
                      </i>
                    </div>
                  </Td>
                  <Td num>{taka(m.sales)}</Td>
                  <Td num>{taka(m.cost)}</Td>
                  <Td num className={signed(m.profit)}>{taka(m.profit)}</Td>
                </tr>
              ))}
            </Table>
          ) : (
            <p className={empty}>No sales in this period.</p>
          )}

          <h3 className={sectionTitle}>Profit by product</h3>
          {d.byProduct.length ? (
            <Table head={<><Th>Product</Th><Th num>Sold</Th><Th num>Sales</Th><Th num>Cost</Th><Th num>Profit</Th><Th num>Margin</Th></>}>
              {d.byProduct.map((p) => (
                <tr key={p.name}>
                  <Td>{p.name}</Td>
                  <Td num>{p.units}</Td>
                  <Td num>{taka(p.sales)}</Td>
                  <Td num>{taka(p.cost)}</Td>
                  <Td num className={signed(p.profit)}>{taka(p.profit)}</Td>
                  <Td num>{p.sales ? Math.round((p.profit / p.sales) * 100) : 0}%</Td>
                </tr>
              ))}
            </Table>
          ) : (
            <p className={empty}>Nothing sold in this period.</p>
          )}

          <h3 className={sectionTitle}>Purchases by supplier</h3>
          {d.purchases.bySupplier.length ? (
            <Table head={<><Th>Supplier</Th><Th num>Purchases</Th><Th num>Total</Th><Th num>Paid</Th><Th num>Due</Th></>}>
              {d.purchases.bySupplier.map((s) => (
                <tr key={s.id}>
                  <Td>{s.name}</Td>
                  <Td num>{s.purchases}</Td>
                  <Td num>{taka(s.total)}</Td>
                  <Td num>{taka(s.paid)}</Td>
                  <Td num className={s.total - s.paid > 0 ? neg : ""}>{taka(s.total - s.paid)}</Td>
                </tr>
              ))}
              <tr className="[&_td]:border-t [&_td]:border-t-line [&_td]:bg-raised [&_td]:font-semibold">
                <Td>Total</Td>
                <Td></Td>
                <Td num>{taka(d.purchases.total)}</Td>
                <Td num>{taka(d.purchases.paid)}</Td>
                <Td num>{taka(d.purchases.total - d.purchases.paid)}</Td>
              </tr>
            </Table>
          ) : (
            <p className={empty}>No purchases in this period.</p>
          )}
        </>
      )}
    </section>
  );
}
