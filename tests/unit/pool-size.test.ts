import { afterEach, expect, test, vi } from "vitest";
import { poolSize } from "@/db/pool";

afterEach(() => vi.unstubAllEnvs());
const SUPABASE = "postgresql://postgres.x:pw@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres";
const PGLITE = "postgres://postgres:postgres@127.0.0.1:54322/postgres";

test("production: a few connections per request, so the layout and the page can query at the same time", () => {
  vi.stubEnv("NODE_ENV", "production");
  expect(poolSize(SUPABASE)).toBe(3);
});
test("next dev + Supabase: a pool, because all requests share one client", () => {
  vi.stubEnv("NODE_ENV", "development");
  expect(poolSize(SUPABASE)).toBe(10);
});
test("next dev + local PGlite: one connection (PGlite needs it)", () => {
  vi.stubEnv("NODE_ENV", "development");
  expect(poolSize(PGLITE)).toBe(1);
});

test("Vercel (or any Node server): one shared client for all requests, so a pool", () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL", "1");
  expect(poolSize(SUPABASE)).toBe(10);
});
