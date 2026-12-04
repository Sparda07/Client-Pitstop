"use client";
import { useEffect, useState } from "react";
import { api } from "./api";

export default function SettingsTab({ toast }) {
  const [s, setS] = useState(null);
  useEffect(() => { api("/settings").then(setS).catch((e) => toast(e.message, 1)); }, [toast]);
  if (!s) return null;
  const set = (k) => (e) => setS({ ...s, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    try { await api("/settings", { method: "PUT", body: s }); toast("Settings saved. They are live on the website."); } catch (err) { toast(err.message, 1); }
  }
  return (
    <section>
      <form id="settingsForm" onSubmit={save}>
        <label>Delivery charge inside Dhaka (৳)<input type="number" min="0" value={s.deliveryDhaka} onChange={set("deliveryDhaka")} /></label>
        <label>Delivery charge outside Dhaka (৳)<input type="number" min="0" value={s.deliveryOutside} onChange={set("deliveryOutside")} /></label>
        <label>bKash number (leave empty to hide bKash)<input type="text" inputMode="tel" placeholder="01XXXXXXXXX" value={s.bkash} onChange={set("bkash")} /></label>
        <label>Nagad number (leave empty to hide Nagad)<input type="text" inputMode="tel" placeholder="01XXXXXXXXX" value={s.nagad} onChange={set("nagad")} /></label>
        <label className="chk"><input type="checkbox" checked={!!s.cod} onChange={(e) => setS({ ...s, cod: e.target.checked })} /> Allow Cash on Delivery</label>
        <button className="btn" type="submit">Save settings</button>
        <small>Changes are live on the website straight away.</small>
      </form>
    </section>
  );
}
