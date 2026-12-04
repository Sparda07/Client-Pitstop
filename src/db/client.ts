// Database connection. Phase 2 (Supabase) replaces this file with a Postgres client.
import { drizzle } from "drizzle-orm/d1";
import type { BatchItem } from "drizzle-orm/batch";
import { getEnv } from "@/lib/cloudflare";
import * as schema from "./schema";

/** Drizzle database for the current request. */
export async function getDb() {
  return drizzle((await getEnv()).DB, { schema });
}

export type Db = Awaited<ReturnType<typeof getDb>>;
export type Statement = BatchItem<"sqlite">;

/** Runs several write statements as one all-or-nothing batch. */
export async function runBatch(db: Db, statements: Statement[]): Promise<void> {
  if (!statements.length) return;
  await db.batch(statements as [Statement, ...Statement[]]); // DIALECT: D1 batch; Postgres uses db.transaction
}
