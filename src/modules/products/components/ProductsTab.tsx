"use client";

import { useEffect, useRef, useState, type CSSProperties, type Dispatch, type SetStateAction } from "react";
import { useDebounced } from "@/lib/useDebounced";
import { btn, chip, empty } from "@/components/admin/styles";
import { adminStock, STOCK_LABEL, takaAdmin as taka, type StockLevel } from "@/lib/format";
import { api, errorText, type Toast } from "@/modules/admin/api-client";
import type { IntentProps } from "@/modules/admin/intents";
import type { AdminProduct } from "../types";
import { ProductDrawer, type ProductDraft } from "./ProductDrawer";
import { QtyStepper } from "./QtyStepper";

const BADGE: Record<StockLevel, string> = { in: "bg-success", low: "bg-warn", out: "bg-danger text-white" };
const STATS: [StockLevel | "all", string, string][] = [
  ["all", "All items", "#FDBE0A"],
  ["in", "In stock", "#3ecf8e"],
  ["low", "Low stock", "#ff9d2e"],
  ["out", "Out of stock", "#E8262B"],
];

interface Props extends IntentProps {
  items: AdminProduct[];
  setItems: Dispatch<SetStateAction<AdminProduct[]>>;
  toast: Toast;
  reload: () => void;
}

/** Product cards with stock counts, filters and the edit drawer. */
export function ProductsTab({ items, setItems, toast, reload, intent, onIntentDone }: Props) {
  const [qNow, setQ] = useState("");
  const q = useDebounced(qNow);
  const [cat, setCat] = useState("All");
  const [status, setStatus] = useState<StockLevel | "all">("all");
  const [draft, setDraft] = useState<ProductDraft | null>(null);
  const timers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});
  useEffect(() => {
    if (intent?.type === "newProduct") {
      setDraft({ name: "", category: "", price: "", qty: 0, img: "", desc: "" });
      onIntentDone?.();
    } else if (intent?.type === "editProduct" && items.length) {
      const p = items.find((x) => x.id === intent.id);
      if (p) setDraft({ ...p });
      onIntentDone?.();
    }
  }, [intent, items, onIntentDone]);

  const countOf = (s: StockLevel | "all") => (s === "all" ? items.length : items.filter((p) => adminStock(p) === s).length);
  const cats = ["All", ...new Set(items.map((p) => p.category).filter(Boolean))];
  const list = items.filter(
    (p) => (cat === "All" || p.category === cat) && (status === "all" || adminStock(p) === status) && (p.name + " " + p.category).toLowerCase().includes(q),
  );

  // Quick stock change on a card: saved 0.6s after the last click.
  function setQty(id: number, v: number | string) {
    const qty = Math.max(0, Number(v) || 0);
    setItems((all) => all.map((p) => (p.id === id ? { ...p, qty } : p)));
    clearTimeout(timers.current[id]);
    timers.current[id] = setTimeout(async () => {
      const p = items.find((x) => x.id === id);
      if (!p) return;
      try {
        await api("/products/" + id, { method: "PUT", body: { ...p, qty } });
        toast("Stock saved");
      } catch (e) {
        toast(errorText(e), true);
      }
    }, 600);
  }
  const blank: ProductDraft = { name: "", category: cat !== "All" ? cat : "", price: "", qty: 0, img: "", desc: "" };

  return (
    <div>
      <div className="grid grid-cols-4 gap-[.8rem] max-[700px]:grid-cols-2">
        {STATS.map(([k, label, color]) => (
          <button
            key={k}
            style={{ "--c": color } as CSSProperties}
            onClick={() => setStatus(status === k ? "all" : k)}
            className={`cursor-pointer rounded-[8px] border border-l-[3px] border-l-(--c) px-4 py-[.9rem] text-left [transition:transform_.15s,border-color_.15s] hover:[transform:translateY(-2px)] ${
              status === k ? "border-(--c) bg-raised" : "border-line bg-panel"
            }`}
          >
            <b className="block text-[1.8rem] leading-[1.1] font-semibold">{countOf(k)}</b>
            <span className="text-[.8rem] text-muted">{label}</span>
          </button>
        ))}
      </div>
      <div className="mt-[1.4rem] mb-4 flex flex-wrap items-center gap-[.8rem]">
        <input
          id="search"
          type="search"
          placeholder="Search products…"
          aria-label="Search products"
          className="max-w-[320px] flex-[1_1_220px]"
          onChange={(e) => setQ(e.target.value.trim().toLowerCase())}
        />
        <div className="flex flex-[2_1_300px] flex-wrap gap-[.4rem]">
          {cats.map((c) => (
            <button key={c} className={chip} aria-pressed={c === cat} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
        <button className={`${btn} ml-auto max-[700px]:ml-0 max-[700px]:w-full`} onClick={() => setDraft(blank)}>
          + Add item
        </button>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4 max-[560px]:grid-cols-2 max-[560px]:gap-2.5">
        {list.length ? (
          list.map((p, i) => {
            const level = adminStock(p);
            const open = () => setDraft({ ...p });
            return (
              <article
                key={p.id}
                style={{ animationDelay: Math.min(i, 12) * 25 + "ms" }}
                className="flex animate-[in_.3s_both] flex-col overflow-hidden rounded-[8px] border border-line bg-panel [transition:border-color_.2s,transform_.2s] hover:border-brand hover:[transform:translateY(-3px)]"
              >
                <div onClick={open} className="relative grid aspect-[4/3] cursor-pointer place-items-center bg-raised text-[.8rem] text-muted">
                  {p.img ? <img src={p.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" /> : "No photo"}
                  <span className={`absolute top-[.7rem] left-0 px-[.7rem] py-[.1rem] text-[.72rem] font-semibold text-black max-[560px]:top-2 max-[560px]:px-2 max-[560px]:text-[.66rem] ${BADGE[level]}`}>{STOCK_LABEL[level]}</span>
                  {p.featured ? <span className="absolute top-[.7rem] right-[.7rem] text-brand" title="Featured on the home page">★</span> : null}
                </div>
                <div onClick={open} className="grid flex-1 cursor-pointer gap-[.15rem] p-[.9rem] max-[560px]:p-[.65rem] [&_small]:text-muted max-[560px]:[&_small]:text-[.72rem]">
                  <small>
                    {p.category}
                    {p.variants?.length ? " · " + p.variants.length + " options" : ""}
                  </small>
                  <h3 className="text-[1rem] font-medium max-[560px]:text-[.88rem] max-[560px]:leading-[1.3]">{p.name}</h3>
                  <span className="font-semibold text-brand">{taka(p.price)}</span>
                  {p.cost ? <small className="ml-[.4rem]"> cost {taka(p.cost)}</small> : null}
                </div>
                <div className="flex items-center justify-between border-t border-line px-[.9rem] py-[.6rem] text-[.8rem] text-muted max-[560px]:justify-center max-[560px]:px-1.5">
                  <span className="max-[560px]:hidden">Stock</span>
                  {p.variants?.length ? <b>{p.qty} in total</b> : <QtyStepper compact value={p.qty || 0} onChange={(v) => setQty(p.id, v)} />}
                </div>
              </article>
            );
          })
        ) : (
          <p className={empty}>{items.length ? "Nothing matches. Try another search or filter." : "No products yet. Press “Add item” to start."}</p>
        )}
      </div>
      {draft && (
        <ProductDrawer
          key={draft.id ?? "new"}
          draft={draft}
          cats={cats.slice(1)}
          toast={toast}
          onClose={() => setDraft(null)}
          onSaved={() => {
            setDraft(null);
            reload();
          }}
          onDeleted={(id) => {
            setItems((all) => all.filter((x) => x.id !== id));
            setDraft(null);
          }}
        />
      )}
    </div>
  );
}
