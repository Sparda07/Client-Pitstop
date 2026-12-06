// The Supabase transaction pooler hangs when two queries are sent at once on one connection
// (postgres.js pipelines them). Each request uses a single connection, so database code must
// await queries one after another — no Promise.all in server-side database code.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";

function serverDbFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === "components" ? [] : serverDbFiles(p);
    return /\.(ts|tsx)$/.test(name) ? [p] : [];
  });
}

// Browser code ("use client") only sends separate HTTP requests, so it may wait for several at once.
const isClient = (src: string) => /^\s*["']use client["']/.test(src);

test("database code never runs queries in parallel", () => {
  const offenders = [...serverDbFiles("src/modules"), ...serverDbFiles("src/db")].filter((f) => {
    const src = readFileSync(f, "utf8");
    return !isClient(src) && src.includes("Promise.all");
  });
  expect(offenders).toEqual([]);
});
