// DATABASE_URL for the db:* scripts: taken from the environment, or else from .env (or the older .dev.vars).
import { existsSync, readFileSync } from "node:fs";
import postgres from "postgres";

export function databaseUrl(): string {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  for (const file of [".env", ".dev.vars"]) {
    if (!existsSync(file)) continue;
    const m = /^DATABASE_URL\s*=\s*"?([^"\r\n]+)"?/m.exec(readFileSync(file, "utf8"));
    if (m) return m[1];
  }
  throw new Error("DATABASE_URL is not set. Put it in .env or pass it as an environment variable.");
}

/** True for the local PGlite database (npm run db:local), false for Supabase. */
export const isLocal = (url: string) => ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

/** A single-connection client for scripts. Close it with `await sql.end()`. */
export const connect = (url = databaseUrl()) => postgres(url, { max: 1, prepare: false, onnotice: () => {} });

/** After rows were inserted with their own ids, moves each id counter past the highest id. */
export async function resetIdCounters(sql: postgres.Sql): Promise<void> {
  for (const table of ["products", "variants", "orders", "suppliers", "purchases"]) {
    await sql.unsafe(
      `select setval(pg_get_serial_sequence('${table}', 'id'), coalesce((select max(id) from ${table}), 0) + 1, false)`,
    );
  }
}
