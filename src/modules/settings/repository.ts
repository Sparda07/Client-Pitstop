import { sql } from "drizzle-orm";
import { getDb, runBatch } from "@/db/client";
import { settings } from "@/db/schema";
import type { Settings } from "./types";
import { settingsFromRows } from "./validation";

export async function getSettings(): Promise<Settings> {
  const db = await getDb();
  return settingsFromRows(await db.select().from(settings));
}

export async function saveSettings(s: Settings): Promise<void> {
  const db = await getDb();
  await runBatch(db, (tx) =>
    Object.entries(s).map(([key, v]) =>
      tx
        .insert(settings)
        .values({ key, value: typeof v === "boolean" ? (v ? "1" : "0") : String(v) })
        .onConflictDoUpdate({ target: settings.key, set: { value: sql`excluded.value` } }),
    ),
  );
}
