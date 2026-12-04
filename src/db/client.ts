// Database connection. Phase 2 (Supabase) replaces this file with a Postgres client.
import { drizzle } from "drizzle-orm/d1";
import { getEnv } from "@/lib/cloudflare";
import * as schema from "./schema";

/** Drizzle database for the current request. */
export async function getDb() {
  return drizzle((await getEnv()).DB, { schema });
}

export type Db = Awaited<ReturnType<typeof getDb>>;
