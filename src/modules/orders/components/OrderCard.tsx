"use client";

import { Icon } from "@/components/admin/icons";
import { ghost } from "@/components/admin/styles";
import { formatDateTime } from "@/lib/dates";
import { takaAdmin as taka } from "@/lib/format";
import { printOrder } from "@/modules/admin/print";
import { ORDER_STATUSES, type Order, type OrderStatus } from "../types";
import { PAY_LABEL, STATUS_LABEL } from "../status";
import { StatusBadge } from "./StatusBadge";

const line = "flex justify-between gap-4 py-[.15rem] text-[.9rem]";

/** One order: customer, items, totals, payment and the status dropdown. */
export function OrderCard({ o, onStatus }: { o: Order; onStatus: (o: Order, status: OrderStatus) => void }) {
  return (
    <article className="mb-4 rounded-[4px] border border-l-[3px] border-[#2a2a2a] border-l-brand bg-[#141414] px-[1.2rem] py-4 [&_a]:text-brand [&_p]:my-[.2rem] [&_p]:text-[.9rem] [&_p]:text-[#cfcfcf]">
      <header className="mb-[.8rem] flex flex-wrap items-center gap-[.8rem]">
        <b className="text-[1.1rem]">{o.orderNo}</b>
        <StatusBadge status={o.status} />
        <time className="ml-auto text-[.85rem] text-[#9a9a9a]">{formatDateTime(o.created_at)}</time>
      </header>
      <div className="grid grid-cols-2 gap-6 max-[700px]:grid-cols-1">
        <div>
          <b>{o.name}</b>
          <p>
            <a href={"tel:" + o.phone}>{o.phone}</a>
            {o.email ? (
              <>
                {" · "}
                <a href={"mailto:" + o.email} className="break-all">
                  {o.email}
                </a>
              </>
            ) : null}
          </p>
          <p>
            {o.address}, {o.district} <small>({o.area === "dhaka" ? "Inside Dhaka" : "Outside Dhaka"})</small>
          </p>
          {o.note ? <p className="italic">Note: {o.note}</p> : null}
        </div>
        <div>
          <ul className="m-0 list-none p-0">
            {o.items.map((i, k) => (
              <li key={k} className={line}>
                <span>
                  {i.name}
                  {i.variant ? " (" + i.variant + ")" : ""} × {i.qty}
                </span>
                <span>{taka(i.price * i.qty)}</span>
              </li>
            ))}
            <li className={`${line} text-[#9a9a9a]`}>
              <span>Delivery</span>
              <span>{taka(o.delivery)}</span>
            </li>
            <li className={`${line} mt-[.3rem] border-t border-[#2a2a2a] pt-[.4rem] [&_b]:text-brand`}>
              <span>Total</span>
              <b>{taka(o.total)}</b>
            </li>
          </ul>
          <p className="mt-[.6rem]!">
            {PAY_LABEL[o.pay] || o.pay}
            {o.pay !== "cod" ? (
              <>
                {" "}
                · TrxID <b>{o.trx}</b>
              </>
            ) : null}
          </p>
          {o.items.every((i) => i.cost != null) ? (
            <p className="mt-[.6rem]!">
              Profit on this order: <b className="text-success">{taka(o.items.reduce((s, i) => s + (i.price - (i.cost ?? 0)) * i.qty, 0))}</b>
            </p>
          ) : null}
        </div>
      </div>
      <footer className="mt-[.9rem] flex flex-wrap items-center gap-4 border-t border-[#2a2a2a] pt-[.8rem]">
        <span className="mr-[.8rem] flex flex-wrap gap-2">
          <button className={ghost} onClick={() => printOrder(o)}>
            Print invoice
          </button>
          <a className={`${ghost} inline-flex items-center gap-1.5 text-ink no-underline`} href={`/api/orders/${o.id}/invoice`} download>
            <Icon name="download" className="h-4 w-4" /> Download PDF
          </a>
        </span>
        <label>
          Status{" "}
          <select
            value={o.status}
            onChange={(e) => onStatus(o, e.target.value as OrderStatus)}
            className="ml-[.4rem] rounded-[4px] border border-[#2a2a2a] bg-[#1e1e1e] px-[.6rem] py-[.4rem] [font:inherit] text-[#f4f4f4]"
          >
            {ORDER_STATUSES.map((k) => (
              <option key={k} value={k}>
                {STATUS_LABEL[k]}
              </option>
            ))}
          </select>
        </label>
        <small className="text-[#9a9a9a]">Confirming an order removes its items from stock. Cancelling puts them back.</small>
      </footer>
    </article>
  );
}
