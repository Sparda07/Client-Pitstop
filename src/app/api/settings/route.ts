import type { NextRequest } from "next/server";
import { json, readJson } from "@/lib/http";
import { requireUser } from "@/modules/auth/guard";
import { getSettings, saveSettings } from "@/modules/settings/repository";
import { parseSettingsInput } from "@/modules/settings/validation";

// Public: the checkout reads delivery charges and payment options.
export async function GET() {
  return json(await getSettings());
}

export async function PUT(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  await saveSettings(parseSettingsInput((await readJson(req)) ?? {}));
  return json({ ok: true });
}
