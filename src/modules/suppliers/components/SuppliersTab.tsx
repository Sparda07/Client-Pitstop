"use client";

import { useCallback, useEffect, useState } from "react";
import { useDebounced } from "@/lib/useDebounced";
import { barChip, btn, empty, ghostBase, neg, toolbar, toolbarSearch } from "@/components/admin/styles";
import { Table, Td, Th } from "@/components/admin/Table";
import { formatDay } from "@/lib/dates";
import { takaAdmin as taka } from "@/lib/format";
import { ListSkeleton } from "@/components/admin/Skeleton";
import { api, errorText, peek, type Toast } from "@/modules/admin/api-client";
import type { IntentProps } from "@/modules/admin/intents";
import { printPurchase } from "@/modules/admin/print";
import type { AdminProduct } from "@/modules/products/types";
import { PurchasePanel } from "@/modules/purchases/components/PurchasePanel";
import type { Purchase } from "@/modules/purchases/types";
import type { Supplier } from "../types";
import { SupplierPanel } from "./SupplierPanel";

type PanelState = { type: "supplier"; id: number | null } | { type: "purchase"; supplierId?: number; productId?: number } | null;

const smallGhost = `${ghostBase} px-[.6rem] py-[.2rem] text-[.8rem]`;

/** Suppliers and the purchases made from them. */
export function SuppliersTab({ products, toast, reloadProducts, intent, onIntentDone }: { products: AdminProduct[]; toast: Toast; reloadProducts: () => void } & IntentProps) {
  const [view, setView] = useState<"suppliers" | "purchases">("suppliers");
  const [sups, setSups] = useState<Supplier[] | null>(() => peek<Supplier[]>("/suppliers") ?? null);
  const [purs, setPurs] = useState<Purchase[] | null>(() => peek<Purchase[]>("/purchases") ?? null);
  const [panel, setPanel] = useState<PanelState>(null);
  const [qNow, setQ] = useState("");
  const q = useDebounced(qNow);

  const load = useCallback(async () => {
    try {
      const [s, p] = await Promise.all([api<Supplier[]>("/suppliers"), api<Purchase[]>("/purchases")]);
      setSups(s);
      setPurs(p);
    } catch (e) {
      toast(errorText(e), true);
    }
  }, [toast]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    if (intent?.type === "newSupplier") {
      setPanel({ type: "supplier", id: null });
      onIntentDone?.();
    } else if (intent?.type === "newPurchase" && sups) {
      if (sups.length) setPanel({ type: "purchase", productId: intent.productId });
      else toast("Add a supplier first", true);
      onIntentDone?.();
    }
  }, [intent, sups, onIntentDone, toast]);
  if (!sups || !purs) return <ListSkeleton />;

  const supOf = (id: number) => sups.find((s) => s.id === id);
  async function editPaid(p: Purchase) {
    const v = prompt("Total paid to the supplier for " + p.ref + " (৳)", String(p.paid));
    if (v === null) return;
    try {
      await api("/purchases/" + p.id, { method: "PUT", body: { paid: v, note: p.note } });
      toast("Payment updated");
      load();
    } catch (e) {
      toast(errorText(e), true);
    }
  }
  async function deletePurchase(p: Purchase) {
    if (!confirm("Delete " + p.ref + "?" + (p.stocked ? " The stock it added will be taken back out." : ""))) return;
    try {
      await api("/purchases/" + p.id, { method: "DELETE" });
      toast("Deleted");
      load();
      reloadProducts();
    } catch (e) {
      toast(errorText(e), true);
    }
  }
  const supplierRows = sups.filter((s) => (s.name + s.phone).toLowerCase().includes(q));
  const purchaseRows = purs.filter((p) => (p.supplier + p.ref).toLowerCase().includes(q));
  const due = (t: number, paid: number) => (t - paid > 0 ? neg : "");

  return (
    <section>
      <div className={toolbar}>
        <button className={barChip} aria-pressed={view === "suppliers"} onClick={() => setView("suppliers")}>
          Suppliers <small>{sups.length}</small>
        </button>
        <button className={barChip} aria-pressed={view === "purchases"} onClick={() => setView("purchases")}>
          Purchases <small>{purs.length}</small>
        </button>
        <input type="search" placeholder="Search…" aria-label="Search" className={toolbarSearch} onChange={(e) => setQ(e.target.value.trim().toLowerCase())} />
        <button className={btn} onClick={() => setPanel({ type: "supplier", id: null })}>
          + Supplier
        </button>
        <button className={btn} onClick={() => (sups.length ? setPanel({ type: "purchase" }) : toast("Add a supplier first", true))}>
          + Purchase
        </button>
      </div>

      {view === "suppliers" ? (
        supplierRows.length ? (
          <Table clickable head={<><Th>Supplier</Th><Th>Phone</Th><Th num>Purchases</Th><Th num>Total bought</Th><Th num>Paid</Th><Th num>Due</Th></>}>
            {supplierRows.map((s) => (
              <tr key={s.id} onClick={() => setPanel({ type: "supplier", id: s.id })}>
                <Td><b>{s.name}</b></Td>
                <Td>{s.phone}</Td>
                <Td num>{s.purchases}</Td>
                <Td num>{taka(s.total)}</Td>
                <Td num>{taka(s.paid)}</Td>
                <Td num className={due(s.total, s.paid)}>{taka(s.total - s.paid)}</Td>
              </tr>
            ))}
          </Table>
        ) : (
          <p className={empty}>No suppliers yet. Press “+ Supplier”.</p>
        )
      ) : purchaseRows.length ? (
        <Table head={<><Th>Ref</Th><Th>Date</Th><Th>Supplier</Th><Th num>Total</Th><Th num>Paid</Th><Th num>Due</Th><Th></Th></>}>
          {purchaseRows.map((p) => (
            <tr key={p.id}>
              <Td><b>{p.ref}</b></Td>
              <Td>{formatDay(p.date)}</Td>
              <Td>{p.supplier}</Td>
              <Td num>{taka(p.total)}</Td>
              <Td num>{taka(p.paid)}</Td>
              <Td num className={due(p.total, p.paid)}>{taka(p.total - p.paid)}</Td>
              <Td className="flex justify-end gap-[.4rem]">
                <button className={smallGhost} onClick={() => printPurchase(p, supOf(p.supplierId))}>
                  Print
                </button>
                <button className={smallGhost} onClick={() => editPaid(p)}>
                  Paid
                </button>
                <button className={smallGhost} onClick={() => deletePurchase(p)}>
                  Delete
                </button>
              </Td>
            </tr>
          ))}
        </Table>
      ) : (
        <p className={empty}>No purchases yet.</p>
      )}

      {panel?.type === "supplier" && (
        <SupplierPanel
          key={panel.id ?? "new"}
          sup={panel.id ? (supOf(panel.id) ?? null) : null}
          purchases={purs}
          toast={toast}
          onClose={() => setPanel(null)}
          onChanged={load}
          onNewPurchase={(id) => setPanel({ type: "purchase", supplierId: id })}
        />
      )}
      {panel?.type === "purchase" && (
        <PurchasePanel
          sups={sups}
          products={products}
          supplierId={panel.supplierId}
          productId={panel.productId}
          toast={toast}
          onClose={() => setPanel(null)}
          onSaved={() => {
            setPanel(null);
            load();
            reloadProducts();
          }}
        />
      )}
    </section>
  );
}
