"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { useDebounced } from "@/lib/useDebounced";
import { barChip, empty, toolbar, toolbarSearch } from "@/components/admin/styles";
import { api, errorText, type Toast } from "@/modules/admin/api-client";
import type { IntentProps } from "@/modules/admin/intents";
import { STATUS_LABEL } from "../status";
import type { Order, OrderStatus } from "../types";
import { OrderCard } from "./OrderCard";

interface Props extends IntentProps {
  orders: Order[];
  setOrders: Dispatch<SetStateAction<Order[]>>;
  toast: Toast;
  reloadProducts: () => void;
}

/** All orders with search, status filter and status changes. */
export function OrdersTab({ orders, setOrders, toast, reloadProducts, intent, onIntentDone }: Props) {
  const [filter, setFilter] = useState("all");
  const [termNow, setTerm] = useState("");
  const term = useDebounced(termNow);
  const [typed, setTyped] = useState("");
  useEffect(() => {
    if (intent?.type !== "findOrder") return;
    setTyped(intent.term);
    setTerm(intent.term.toLowerCase());
    setFilter("all");
    onIntentDone?.();
  }, [intent, onIntentDone]);
  const count = (k: string) => orders.filter((o) => o.status === k).length;
  const chips: [string, string, number][] = [["all", "All", orders.length], ...Object.entries(STATUS_LABEL).map(([k, v]): [string, string, number] => [k, v, count(k)])];
  const list = orders.filter((o) => (filter === "all" || o.status === filter) && (o.orderNo + " " + o.name + " " + o.phone).toLowerCase().includes(term));

  async function change(o: Order, status: OrderStatus) {
    if (status === "cancelled" && !confirm("Cancel order " + o.orderNo + "?")) return;
    // Show the new status at once; put the old one back if the server says no (e.g. not enough stock).
    setOrders((all) => all.map((x) => (x.id === o.id ? { ...x, status } : x)));
    try {
      await api("/orders/" + o.id, { method: "PUT", body: { status } });
      toast(o.orderNo + " is now " + STATUS_LABEL[status]);
      reloadProducts(); // stock numbers changed
    } catch (e) {
      setOrders((all) => all.map((x) => (x.id === o.id ? { ...x, status: o.status } : x)));
      toast(errorText(e), true);
    }
  }

  return (
    <section>
      <div className={toolbar}>
        <input
          id="oSearch"
          type="search"
          placeholder="Search order no, name or phone…"
          aria-label="Search orders"
          className={toolbarSearch}
          value={typed}
          onChange={(e) => {
            setTyped(e.target.value);
            setTerm(e.target.value.trim().toLowerCase());
          }}
        />
        <div id="oChips">
          {chips.map(([k, v, c]) => (
            <button key={k} className={barChip} aria-pressed={filter === k} onClick={() => setFilter(k)}>
              {v} <small>{c}</small>
            </button>
          ))}
        </div>
      </div>
      <div id="oList">
        {list.length ? (
          list.map((o) => <OrderCard key={o.id} o={o} onStatus={change} />)
        ) : (
          <p className={empty}>{orders.length ? "No orders match." : "No orders yet. They will appear here."}</p>
        )}
      </div>
    </section>
  );
}
