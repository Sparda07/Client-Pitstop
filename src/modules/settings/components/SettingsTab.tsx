"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { btn } from "@/components/admin/styles";
import { FormSkeleton } from "@/components/admin/Skeleton";
import { api, errorText, peek, type Toast } from "@/modules/admin/api-client";
import type { Settings } from "../types";

const label = "grid gap-[.3rem] text-[.85rem] text-[#cfcfcf]";
const input = "rounded-[4px] border-[#2a2a2a] bg-[#1e1e1e] p-[.65rem] text-[#f4f4f4]";

/** Delivery charges and payment methods for the checkout. */
export function SettingsTab({ toast }: { toast: Toast }) {
  const [s, setS] = useState<Settings | null>(() => peek<Settings>("/settings") ?? null);
  useEffect(() => {
    api<Settings>("/settings")
      .then(setS)
      .catch((e) => toast(errorText(e), true));
  }, [toast]);
  if (!s) return <FormSkeleton fields={4} />;
  const set = (k: keyof Settings) => (e: ChangeEvent<HTMLInputElement>) => setS({ ...s, [k]: e.target.value });

  async function save(e: FormEvent) {
    e.preventDefault();
    try {
      await api("/settings", { method: "PUT", body: s });
      toast("Settings saved. They are live on the website.");
    } catch (err) {
      toast(errorText(err), true);
    }
  }
  return (
    <section>
      <form id="settingsForm" onSubmit={save} className="grid max-w-[420px] gap-4">
        <label className={label}>
          Delivery charge inside Dhaka (৳)
          <input className={input} type="number" min="0" value={s.deliveryDhaka} onChange={set("deliveryDhaka")} />
        </label>
        <label className={label}>
          Delivery charge outside Dhaka (৳)
          <input className={input} type="number" min="0" value={s.deliveryOutside} onChange={set("deliveryOutside")} />
        </label>
        <label className={label}>
          bKash number (leave empty to hide bKash)
          <input className={input} type="text" inputMode="tel" placeholder="01XXXXXXXXX" value={s.bkash} onChange={set("bkash")} />
        </label>
        <label className={label}>
          Nagad number (leave empty to hide Nagad)
          <input className={input} type="text" inputMode="tel" placeholder="01XXXXXXXXX" value={s.nagad} onChange={set("nagad")} />
        </label>
        <label className="flex items-center gap-[.6rem] text-[.85rem] text-[#cfcfcf] [&_input]:w-auto">
          <input type="checkbox" checked={!!s.cod} onChange={(e) => setS({ ...s, cod: e.target.checked })} /> Allow Cash on Delivery
        </label>
        <button className={btn} type="submit">
          Save settings
        </button>
        <small className="text-[#9a9a9a]">Changes are live on the website straight away.</small>
      </form>
    </section>
  );
}
