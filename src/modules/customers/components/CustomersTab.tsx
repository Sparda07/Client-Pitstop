"use client";

import { useEffect, useState } from "react";
import { useDebounced } from "@/lib/useDebounced";
import { Panel } from "@/components/admin/Panel";
import { btn, btnRow, between, empty, ghost, hint, info, miniCard, sectionTitle, toolbar, toolbarSearch } from "@/components/admin/styles";
import { Table, Td, Th } from "@/components/admin/Table";
import { formatDay } from "@/lib/dates";
import { takaAdmin as taka } from "@/lib/format";
import { ListSkeleton } from "@/components/admin/Skeleton";
import { api, errorText, peek, type Toast } from "@/modules/admin/api-client";
import type { IntentProps } from "@/modules/admin/intents";
import { printCustomer, printOrder } from "@/modules/admin/print";
import { StatusBadge } from "@/modules/orders/components/StatusBadge";
import type { Customer } from "../types";

/** Everyone who ordered, grouped by phone number, with their order history. */
export function CustomersTab({ toast, intent, onIntentDone }: { toast: Toast } & IntentProps) {
  const [list, setList] = useState<Customer[] | null>(() => peek<Customer[]>("/customers") ?? null);
  const [qNow, setQ] = useState("");
  const q = useDebounced(qNow);
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => {
    api<Customer[]>("/customers")
      .then(setList)
      .catch((e) => toast(errorText(e), true));
  }, [toast]);
  useEffect(() => {
    if (intent?.type !== "openCustomer" || !list) return;
    setSel(intent.phone);
    onIntentDone?.();
  }, [intent, list, onIntentDone]);
  if (!list) return <ListSkeleton />;
  const rows = list.filter((c) => (c.name + c.phone + c.district).toLowerCase().includes(q));
  const c = sel ? list.find((x) => x.phone === sel) : undefined;

  return (
    <section>
      <div className={toolbar}>
        <input type="search" placeholder="Search name or phone…" aria-label="Search customers" className={toolbarSearch} onChange={(e) => setQ(e.target.value.trim().toLowerCase())} />
        <span className={hint}>{list.length} customers</span>
      </div>
      {rows.length ? (
        <Table clickable head={<><Th>Customer</Th><Th>Phone</Th><Th>Area</Th><Th num>Orders</Th><Th num>Total spent</Th><Th>Last order</Th></>}>
          {rows.map((x) => (
            <tr key={x.phone} onClick={() => setSel(x.phone)}>
              <Td><b>{x.name}</b></Td>
              <Td>{x.phone}</Td>
              <Td>{x.district}</Td>
              <Td num>{x.count}</Td>
              <Td num>{taka(x.spent)}</Td>
              <Td>{formatDay(x.last)}</Td>
            </tr>
          ))}
        </Table>
      ) : (
        <p className={empty}>{list.length ? "No customers match." : "Customers appear here after their first order."}</p>
      )}

      {c && (
        <Panel title={c.name} onClose={() => setSel(null)} wide>
          <div className={info}>
            <p>
              <a href={"tel:" + c.phone}>{c.phone}</a>
              {c.email ? (
                <>
                  {" · "}
                  <a href={"mailto:" + c.email} className="break-all">
                    {c.email}
                  </a>
                </>
              ) : null}
            </p>
            <p>
              {c.address}, {c.district} <small>({c.area === "dhaka" ? "Inside Dhaka" : "Outside Dhaka"})</small>
            </p>
            <p>
              <b>{c.count}</b> orders · <b>{taka(c.spent)}</b> total · customer since {formatDay(c.first)}
            </p>
          </div>
          <div className={btnRow}>
            <button className={btn} onClick={() => printCustomer(c)}>
              Print customer sheet
            </button>
          </div>
          <h3 className={sectionTitle}>Orders</h3>
          {c.orders.map((o) => (
            <div className={miniCard} key={o.id}>
              <div>
                <b>{o.orderNo}</b> <StatusBadge status={o.status} /> <small>{formatDay(o.created_at)}</small>
              </div>
              <p>{o.items.map((i) => i.name + (i.variant ? " (" + i.variant + ")" : "") + " × " + i.qty).join(", ")}</p>
              <div className={between}>
                <b>{taka(o.total)}</b>
                <span className="flex gap-2">
                  <button className={ghost} onClick={() => printOrder(o)}>
                    Print invoice
                  </button>
                  <a className={`${ghost} text-ink no-underline`} href={`/api/orders/${o.id}/invoice`} download aria-label={`Download invoice ${o.orderNo} as PDF`}>
                    PDF
                  </a>
                </span>
              </div>
            </div>
          ))}
        </Panel>
      )}
    </section>
  );
}
