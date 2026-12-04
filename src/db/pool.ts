// How many connections the database client may open.
//
// Production (Cloudflare Workers): every request gets its own client → 1 connection, queries run one after another.
// `next dev`: all requests share one client. With 1 connection, requests that arrive together (the admin loads
// products, orders and the overview at once) would be pipelined on it, and the Supabase pooler hangs on that.
// So dev gets a small pool. The local PGlite server (`npm run db:local`) only works correctly with 1.

const isLocalHost = (url: string) => ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

export function poolSize(url: string): number {
  if (process.env.NODE_ENV !== "development") return 1;
  return isLocalHost(url) ? 1 : 10;
}
