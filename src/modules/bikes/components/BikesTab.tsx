"use client";

import { useCallback, useEffect, useState } from "react";
import { barChip, btn, empty, toolbar } from "@/components/admin/styles";
import { km, takaAdmin as taka } from "@/lib/format";
import { ListSkeleton } from "@/components/admin/Skeleton";
import { api, errorText, peek, type Toast } from "@/modules/admin/api-client";
import type { IntentProps } from "@/modules/admin/intents";
import type { BikeStatus, UsedBike } from "../types";
import { BikeDrawer, blankBike, type BikeDraft } from "./BikeDrawer";

const STATUS_BADGE: Record<BikeStatus, string> = { available: "bg-success text-black", sold: "bg-danger text-white", hidden: "bg-[#444] text-ink" };
const FILTERS: ["all" | BikeStatus, string][] = [
  ["all", "All"],
  ["available", "Available"],
  ["sold", "Sold"],
  ["hidden", "Hidden"],
];

/** Admin list of second-hand bikes with the add/edit drawer. */
export function BikesTab({ toast, intent, onIntentDone }: { toast: Toast } & IntentProps) {
  const [bikes, setBikes] = useState<UsedBike[] | null>(() => peek<UsedBike[]>("/bikes?all=1") ?? null);
  const [filter, setFilter] = useState<"all" | BikeStatus>("all");
  const [draft, setDraft] = useState<BikeDraft | null>(null);

  const load = useCallback(async () => {
    try {
      setBikes(await api<UsedBike[]>("/bikes?all=1"));
    } catch (e) {
      toast(errorText(e), true);
    }
  }, [toast]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    if (intent?.type === "newBike") {
      setDraft(blankBike());
      onIntentDone?.();
    } else if (intent?.type === "editBike" && bikes) {
      const b = bikes.find((x) => x.id === intent.id);
      if (b) setDraft({ ...b, year: b.year ?? "" });
      onIntentDone?.();
    }
  }, [intent, bikes, onIntentDone]);
  if (!bikes) return <ListSkeleton />;

  const count = (s: BikeStatus) => bikes.filter((b) => b.status === s).length;
  const list = bikes.filter((b) => filter === "all" || b.status === filter);

  return (
    <section>
      <div className={toolbar}>
        {FILTERS.map(([k, label]) => (
          <button key={k} className={barChip} aria-pressed={filter === k} onClick={() => setFilter(k)}>
            {label} <small>{k === "all" ? bikes.length : count(k)}</small>
          </button>
        ))}
        <button className={`${btn} ml-auto max-[700px]:ml-0 max-[700px]:w-full`} onClick={() => setDraft(blankBike())}>
          + Add bike
        </button>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
        {list.length ? (
          list.map((b) => (
            <button
              key={b.id}
              onClick={() => setDraft({ ...b, year: b.year ?? "" })}
              className="flex cursor-pointer flex-col overflow-hidden rounded-[8px] border border-line bg-panel p-0 text-left transition-[border-color,transform] duration-200 hover:-translate-y-[3px] hover:border-brand"
            >
              <div className="relative aspect-[4/3] w-full bg-raised">
                {b.images[0] ? <img src={b.images[0]} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-[.8rem] text-muted">No photo</span>}
                <span className={`absolute top-[.7rem] left-0 px-[.7rem] py-[.1rem] text-[.72rem] font-semibold capitalize ${STATUS_BADGE[b.status]}`}>{b.status}</span>
                {b.featured ? <span className="absolute top-[.7rem] right-[.7rem] text-brand" title="Featured">★</span> : null}
              </div>
              <div className="grid gap-[.15rem] p-[.9rem]">
                <small className="text-muted">
                  {b.brand || "—"}
                  {b.year ? " · " + b.year : ""} · {km(b.odo)}
                </small>
                <h3 className="text-[1rem] font-medium">{b.title}</h3>
                <span className="font-semibold text-brand">{taka(b.price)}</span>
                <small className="text-muted">{b.images.length} photos</small>
              </div>
            </button>
          ))
        ) : (
          <p className={empty}>{bikes.length ? "No bikes with this status." : "No bikes yet. Press “+ Add bike” to list one."}</p>
        )}
      </div>
      {draft && (
        <BikeDrawer
          key={draft.id ?? "new"}
          draft={draft}
          toast={toast}
          onClose={() => setDraft(null)}
          onSaved={() => {
            setDraft(null);
            load();
          }}
        />
      )}
    </section>
  );
}
