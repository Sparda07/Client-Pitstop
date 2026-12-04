import { json, requireUser } from "@/lib/auth";
import { getSettings, saveSettings } from "@/lib/db";

export async function GET() {
  return json(await getSettings());
}
export async function PUT(req) {
  const a = await requireUser(req); if (a.error) return a.error;
  const b = await req.json().catch(() => ({}));
  const n = (v) => Math.max(0, Math.round(Number(v) || 0));
  const digits = (v) => String(v || "").replace(/\D/g, "").slice(0, 15);
  await saveSettings({ deliveryDhaka: n(b.deliveryDhaka), deliveryOutside: n(b.deliveryOutside), bkash: digits(b.bkash), nagad: digits(b.nagad), cod: !!b.cod });
  return json({ ok: true });
}
