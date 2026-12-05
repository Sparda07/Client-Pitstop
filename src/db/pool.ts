// How many connections the database client may open.
//
// postgres.js sends a query on a new connection while it may still open one; only when all are busy
// does it queue ("pipeline") queries on a busy connection – and the Supabase transaction pooler hangs on that.
//
// Production (Cloudflare Workers): every request gets its own client. The layout, the page and its
// metadata render at the same time and may each query, so a request gets up to 3 connections.
// `next dev`: all requests share one client, and requests arrive together (the admin loads products,
// orders and the overview at once), so dev gets a bigger pool. The local PGlite server only works with 1.

const isLocalHost = (url: string) => ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

export function poolSize(url: string): number {
  // Vercel (or any Node server): one client shared by every request, like `next dev`.
  if (process.env.VERCEL) return 10;
  if (process.env.NODE_ENV !== "development") return 3;
  return isLocalHost(url) ? 1 : 10;
}
