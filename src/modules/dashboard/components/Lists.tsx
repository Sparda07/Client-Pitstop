"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Icon, type IconName } from "@/components/admin/icons";
import { formatLong, parts, MONTHS } from "@/lib/calendar";
import { formatDateTime } from "@/lib/dates";
import { takaAdmin as taka } from "@/lib/format";
import { api, errorText, type Toast } from "@/modules/admin/api-client";
import type { Intent } from "@/modules/admin/intents";
import type { SectionKey } from "@/modules/admin/sections";
import { BOOKING_STATUS_LABEL } from "@/modules/bookings/status";
import type { Booking } from "@/modules/bookings/types";
import { StatusBadge } from "@/modules/orders/components/StatusBadge";
import { PAY_LABEL, STATUS_LABEL } from "@/modules/orders/status";
import { ORDER_STATUSES, type OrderStatus } from "@/modules/orders/types";
import type { Dashboard, OrderLite } from "../types";
import { Card, Empty, HeadLink } from "./widgets";

type Go = (key: SectionKey, intent?: Intent) => void;

const row = "flex items-center gap-3 rounded-[12px] px-2 py-2 transition-colors hover:bg-white/[.03]";
const smallBtn =
  "cursor-pointer rounded-[9px] border px-2.5 py-[.3rem] font-sans text-[.78rem] font-medium transition-colors disabled:cursor-wait disabled:opacity-60";

/** Pending orders to confirm, new bookings and products running out. */
export function NeedsAttention({ d, go, toast, onChanged }: { d: Dashboard; go: Go; toast: Toast; onChanged: () => void }) {
  const [pending, setPending] = useState<OrderLite[]>(d.pending);
  const [busy, setBusy] = useState<number | null>(null);
  useEffect(() => setPending(d.pending), [d.pending]);

  async function confirmOrder(o: OrderLite) {
    setBusy(o.id);
    const before = pending;
    setPending((all) => all.filter((x) => x.id !== o.id)); // off the list at once; back if saving fails
    try {
      await api("/orders/" + o.id, { method: "PUT", body: { status: "confirmed" } });
      toast(`${o.orderNo} is now Confirmed`);
      onChanged();
    } catch (e) {
      setPending(before);
      toast(errorText(e), true);
    }
    setBusy(null);
  }

  const nothing = !pending.length && !d.newBookings && !d.lowStock.length;
  return (
    <Card title="Needs attention" icon="alert" className="h-full">
      {nothing ? (
        <div className="grid place-items-center gap-2 py-10 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-success/15 text-[1.4rem] text-success">✓</span>
          <p className="font-medium">All caught up</p>
          <p className="text-[.85rem] text-muted">No pending orders, new bookings or low stock.</p>
        </div>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
          {pending.length ? (
            <div>
              <p className="mb-1 px-2 text-[.72rem] font-semibold tracking-[.08em] text-muted uppercase">Orders to confirm</p>
              <ul className="m-0 grid grid-cols-[minmax(0,1fr)] list-none p-0">
                <AnimatePresence initial={false}>
                  {pending.map((o) => (
                    <motion.li key={o.id} layout exit={{ opacity: 0, x: 24, height: 0 }} transition={{ duration: 0.25 }} className={row}>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[.9rem]">
                          <b className="font-semibold">{o.orderNo}</b> · {o.name}
                        </p>
                        <p className="truncate text-[.75rem] text-muted">
                          {taka(o.total)} · {o.pay === "cod" ? "Cash on delivery" : `${PAY_LABEL[o.pay]} – check TrxID ${o.trx.toUpperCase()}`}
                        </p>
                      </div>
                      <button disabled={busy === o.id} onClick={() => confirmOrder(o)} className={`${smallBtn} border-brand/40 bg-brand/10 text-brand hover:bg-brand hover:text-black`}>
                        {busy === o.id ? "…" : "Confirm"}
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>
          ) : null}

          {d.newBookings ? (
            <button onClick={() => go("bookings")} className={`${row} w-full cursor-pointer border-0 bg-brand/[.06] text-left font-sans text-ink`}>
              <Icon name="bookings" className="h-5 w-5 text-brand" />
              <span className="flex-1 text-[.9rem]">
                <b className="font-semibold">{d.newBookings}</b> new service booking{d.newBookings > 1 ? "s" : ""} to answer
              </span>
              <span className="text-[.8rem] text-muted">Review →</span>
            </button>
          ) : null}

          {d.lowStock.length ? (
            <div>
              <p className="mb-1 px-2 text-[.72rem] font-semibold tracking-[.08em] text-muted uppercase">Running low</p>
              <ul className="m-0 grid grid-cols-[minmax(0,1fr)] list-none p-0">
                {d.lowStock.map((s) => (
                  <li key={s.name} className={row}>
                    <span className={`grid h-7 min-w-7 place-items-center rounded-[8px] px-1 text-[.78rem] font-bold ${s.qty <= 0 ? "bg-danger/15 text-[#ff6b6b]" : "bg-warn/15 text-warn"}`}>{s.qty}</span>
                    <span className="min-w-0 flex-1 truncate text-[.88rem]">{s.name}</span>
                    <button onClick={() => go("suppliers", { type: "newPurchase", productId: s.productId })} className={`${smallBtn} border-line bg-transparent text-soft hover:border-brand hover:text-brand`}>
                      Restock
                    </button>
                    <button onClick={() => go("products", { type: "editProduct", id: s.productId })} className={`${smallBtn} border-line bg-transparent text-soft hover:border-brand hover:text-brand`}>
                      Edit
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}
    </Card>
  );
}

const STATUS_COLOR: Record<OrderStatus, string> = { pending: "#ff9d2e", confirmed: "#fdbe0a", shipped: "#4aa3ff", delivered: "#3ecf8e", cancelled: "#e8262b" };

/** Orders in the period split by status. */
export function StatusBar({ status, go }: { status: Dashboard["status"]; go: Go }) {
  const total = ORDER_STATUSES.reduce((s, k) => s + status[k], 0);
  return (
    <Card title="Orders by status" icon="orders" action={<HeadLink onClick={() => go("orders")}>All orders</HeadLink>}>
      {total ? (
        <>
          <div className="flex h-3 gap-[2px] overflow-hidden rounded-full" role="img" aria-label="Orders by status">
            {ORDER_STATUSES.filter((k) => status[k]).map((k, i) => (
              <motion.span
                key={k}
                initial={{ flexGrow: 0 }}
                animate={{ flexGrow: status[k] }}
                transition={{ duration: 0.6, delay: 0.1 + i * 0.05 }}
                className="h-full min-w-[6px] first:rounded-l-full last:rounded-r-full"
                style={{ background: STATUS_COLOR[k], flexBasis: 0 }}
              />
            ))}
          </div>
          <ul className="m-0 mt-4 grid list-none grid-cols-5 gap-2 p-0 max-[560px]:grid-cols-3">
            {ORDER_STATUSES.map((k) => (
              <li key={k} className="grid gap-0.5">
                <span className="flex items-center gap-1.5 text-[.74rem] text-muted">
                  <i className="h-2 w-2 rounded-[3px]" style={{ background: STATUS_COLOR[k] }} />
                  {STATUS_LABEL[k]}
                </span>
                <b className="text-[1.15rem] font-semibold">{status[k]}</b>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <Empty>No orders in this period yet.</Empty>
      )}
    </Card>
  );
}

/** Newest orders with an invoice download. */
export function RecentOrders({ orders, go }: { orders: OrderLite[]; go: Go }) {
  return (
    <Card title="Recent orders" icon="orders" action={<HeadLink onClick={() => go("orders")}>View all</HeadLink>}>
      {orders.length ? (
        <ul className="m-0 grid grid-cols-[minmax(0,1fr)] list-none p-0">
          {orders.map((o) => (
            <li key={o.id} className={row}>
              <button onClick={() => go("orders", { type: "findOrder", term: o.orderNo })} className="min-w-0 flex-1 cursor-pointer border-0 bg-transparent p-0 text-left font-sans text-ink">
                <p className="truncate text-[.9rem]">
                  <b className="font-semibold">{o.orderNo}</b> · {o.name}
                </p>
                <p className="text-[.74rem] text-muted">{formatDateTime(o.created_at)}</p>
              </button>
              <StatusBadge status={o.status} />
              <b className="w-[78px] text-right text-[.9rem] font-semibold">{taka(o.total)}</b>
              <a
                href={`/api/orders/${o.id}/invoice`}
                download
                title={`Download invoice ${o.orderNo}`}
                aria-label={`Download invoice ${o.orderNo}`}
                className="grid h-8 w-8 place-items-center rounded-[9px] border border-line text-muted transition-colors hover:border-brand hover:text-brand"
              >
                <Icon name="download" />
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>No orders yet. They will appear here.</Empty>
      )}
    </Card>
  );
}

const dayChip = (date: string) => {
  if (!date) return ["Any", "day"];
  const [, m, d] = parts(date);
  return [String(d), MONTHS[m].slice(0, 3)];
};

/** Bookings for the next 7 days (and "any day" ones). */
export function UpcomingBookings({ bookings, go }: { bookings: Booking[]; go: Go }) {
  return (
    <Card title="Upcoming bookings" icon="bookings" action={<HeadLink onClick={() => go("bookings")}>All bookings</HeadLink>}>
      {bookings.length ? (
        <ul className="m-0 grid grid-cols-[minmax(0,1fr)] list-none p-0">
          {bookings.map((b) => {
            const [top, bottom] = dayChip(b.date);
            return (
              <li key={b.id} className={row} title={b.date ? formatLong(b.date) : "Any day"}>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[11px] border border-line bg-raised leading-none">
                  <b className="text-[.95rem] font-semibold">{top}</b>
                  <small className="text-[.62rem] text-muted uppercase">{bottom}</small>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[.9rem] font-medium">{b.service}</p>
                  <p className="truncate text-[.75rem] text-muted">
                    {b.name} · {b.bike}
                  </p>
                </div>
                <span className={`rounded-full px-2 py-[.1rem] text-[.7rem] font-semibold ${b.status === "new" ? "bg-brand/15 text-brand" : "bg-success/15 text-success"}`}>
                  {BOOKING_STATUS_LABEL[b.status]}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty>No bookings coming up.</Empty>
      )}
    </Card>
  );
}

/** Best sellers in the period. */
export function TopProducts({ rows }: { rows: Dashboard["topProducts"] }) {
  const max = Math.max(1, ...rows.map((r) => r.sales));
  return (
    <Card title="Top products" icon="products">
      {rows.length ? (
        <ol className="m-0 grid grid-cols-[minmax(0,1fr)] list-none gap-3 p-0">
          {rows.map((r, i) => (
            <li key={r.name} className="grid gap-1.5">
              <div className="flex items-baseline gap-2 text-[.88rem]">
                <span className="w-4 text-muted">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate">{r.name}</span>
                <span className="text-[.75rem] text-muted">{r.units} sold</span>
                <b className="font-semibold">{taka(r.sales)}</b>
              </div>
              <div className="ml-6 h-1.5 overflow-hidden rounded-full bg-white/[.06]">
                <motion.div initial={{ width: 0 }} animate={{ width: (r.sales / max) * 100 + "%" }} transition={{ duration: 0.7, delay: 0.1 + i * 0.06 }} className="h-full rounded-full bg-brand" />
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <Empty>Nothing sold in this period yet.</Empty>
      )}
    </Card>
  );
}

/** Stock value, money owed and bikes. */
export function MoneyStrip({ money, go }: { money: Dashboard["money"]; go: Go }) {
  const tiles: [string, string, IconName, string, () => void][] = [
    ["Stock value", taka(money.stockValue), "products", "At cost price", () => go("products")],
    ["Owed to suppliers", taka(money.owedToSuppliers), "suppliers", money.owedToSuppliers > 0 ? "Not paid yet" : "All paid", () => go("suppliers")],
    ["Used bikes", `${money.bikesListed} listed`, "bikes", `${money.bikesSold} sold`, () => go("bikes")],
  ];
  return (
    <Card title="Money & stock" icon="money">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
        {tiles.map(([label, value, icon, sub, onClick]) => (
          <button key={label} onClick={onClick} className="flex cursor-pointer items-center gap-3 rounded-[12px] border border-line bg-raised px-3 py-2.5 text-left font-sans text-ink transition-colors hover:border-brand/40">
            <Icon name={icon} className="h-5 w-5 text-brand" />
            <span className="min-w-0 flex-1">
              <span className="block text-[.75rem] text-muted">{label}</span>
              <b className={`text-[1.05rem] font-semibold ${label === "Owed to suppliers" && money.owedToSuppliers > 0 ? "text-[#ff6b6b]" : ""}`}>{value}</b>
            </span>
            <span className="text-[.75rem] text-muted">{sub}</span>
          </button>
        ))}
      </div>
    </Card>
  );
}

/** Shortcuts for the everyday jobs. */
export function QuickActions({ go }: { go: Go }) {
  const actions: [string, IconName, () => void][] = [
    ["Add product", "products", () => go("products", { type: "newProduct" })],
    ["Add used bike", "bikes", () => go("bikes", { type: "newBike" })],
    ["New purchase", "suppliers", () => go("suppliers", { type: "newPurchase" })],
    ["View website", "external", () => window.open("/", "_blank")],
  ];
  return (
    <Card title="Quick actions" icon="bolt">
      <div className="grid grid-cols-2 gap-2">
        {actions.map(([label, icon, onClick]) => (
          <motion.button
            key={label}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={onClick}
            className="grid cursor-pointer justify-items-start gap-2 rounded-[14px] border border-line bg-raised p-3 text-left font-sans text-[.86rem] font-medium text-ink transition-colors hover:border-brand/50 hover:bg-brand/[.06]"
          >
            <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-brand text-black">
              <Icon name={icon} className="h-[17px] w-[17px]" />
            </span>
            {label}
          </motion.button>
        ))}
      </div>
    </Card>
  );
}
