// Database connection: Drizzle + postgres.js, through the Supabase transaction pooler (DATABASE_URL).
import type { PgDatabase } from "drizzle-orm/pg-core";
import { drizzle, type PostgresJsQueryResultHKT } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getContext, pickSecret } from "@/lib/cloudflare";
import { poolSize } from "./pool";
import * as schema from "./schema";

function connect(url: string) {
  // prepare: false — the transaction pooler (port 6543) does not keep prepared statements.
  // fetch_types: false — skips an extra type lookup on every new connection; no custom types are used.
  // max: a few connections per request in production, a bigger pool in `next dev` — see pool.ts.
  // Await queries one after another, never in parallel:
  //   the Supabase transaction pooler hangs on pipelined queries (tests/unit/no-parallel-queries.test.ts guards this).
  return drizzle(postgres(url, { prepare: false, fetch_types: false, max: poolSize(url), idle_timeout: 20 }), { schema });
}

export type Db = ReturnType<typeof connect>;
/** The database or an open transaction. Both run the same queries. */
export type Conn = PgDatabase<PostgresJsQueryResultHKT, typeof schema>;

// One connection per request: Cloudflare Workers cannot reuse a socket in a later request.
// The context object is new for every request in production. In `next dev` it is one shared object, so all
// routes share one connection (kept on globalThis because dev loads this file once per route).
const g = globalThis as { __pitstopDb?: WeakMap<object, Db> };
const pools = (g.__pitstopDb ??= new WeakMap<object, Db>());

/**
 * On Cloudflare the database is reached through Hyperdrive: a Worker cannot open a TLS connection to Supabase
 * itself (Supabase's certificate is signed by its own CA, which Workers do not trust). `next dev` and Vercel run
 * on Node.js and connect straight to DATABASE_URL.
 */
function databaseUrl(env: CloudflareEnv): string {
  if (process.env.NODE_ENV === "production" && env.HYPERDRIVE) return env.HYPERDRIVE.connectionString;
  return pickSecret(env, "DATABASE_URL");
}

/** Drizzle database for the current request. */
export async function getDb(): Promise<Db> {
  const ctx = await getContext();
  let db = pools.get(ctx);
  if (!db) {
    const url = databaseUrl(ctx.env);
    if (!url) throw new Error("DATABASE_URL is not set (.env locally, `wrangler secret put` in production)");
    db = connect(url);
    pools.set(ctx, db);
  }
  return db;
}

/**
 * Runs several write statements, in order, as one all-or-nothing transaction.
 * Build every statement from `tx`, never from `db`: with one connection, a `db` query would wait for the transaction forever.
 */
export async function runBatch(db: Db, build: (tx: Conn) => PromiseLike<unknown>[]): Promise<void> {
  await db.transaction(async (tx) => {
    for (const statement of build(tx)) await statement;
  });
}
