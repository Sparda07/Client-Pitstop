// npm run db:copy-d1 — one-time copy of the live Cloudflare D1 data into Postgres (DATABASE_URL).
//
//   npx wrangler login                      (once, so wrangler can read D1)
//   npm run db:copy-d1                      reads the live D1 database ("--remote")
//   npm run db:copy-d1 -- --local           reads the local D1 copy in .wrangler/ instead (for a test run)
//   npm run db:copy-d1 -- --replace         empties the Postgres tables first, if they already have rows
//
// Rows keep their ids, so order numbers (PS-…), purchase refs (PU-…) and links between tables stay the same.
// Old full image links (https://pitstop-api…workers.dev/img/…) become /img/… links on the way (was fix-old-image-links.sql).
import { execFileSync } from "node:child_process";
import { connect, resetIdCounters } from "./env";

const D1_NAME = "pitstop";
const OLD_IMAGE_HOST = "https://pitstop-api.ranahossainfaruk.workers.dev";
const TABLES = ["products", "variants", "orders", "settings", "suppliers", "purchases"] as const;

const args = process.argv.slice(2);
const source = args.includes("--local") ? "--local" : "--remote";
const replace = args.includes("--replace");

type Row = Record<string, unknown>;

// wrangler's own script, run with this Node (no shell, so the SQL text reaches wrangler in one piece on Windows too).
const WRANGLER = "node_modules/wrangler/bin/wrangler.js";

function readD1(table: string): Row[] {
  const args = [WRANGLER, "d1", "execute", D1_NAME, source, "--json", "--command", `SELECT * FROM ${table} ORDER BY 1`];
  const out = execFileSync(process.execPath, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  return (JSON.parse(out) as { results: Row[] }[])[0].results;
}

/** JSON text for a jsonb column (checked by parsing; sent as text so postgres.js does not turn it into a Postgres array). */
const json = (v: unknown) => JSON.stringify(typeof v === "string" ? JSON.parse(v || "[]") : (v ?? []));
const fixImg = (v: unknown) => {
  const s = String(v ?? "");
  return s.startsWith(OLD_IMAGE_HOST + "/img/") ? s.slice(OLD_IMAGE_HOST.length) : s;
};

/** D1 row → Postgres row: JSON text becomes jsonb, 0/1 becomes true/false, old image links are fixed. */
const convert: Record<(typeof TABLES)[number], (r: Row) => Row> = {
  products: (r) => ({ ...r, img: fixImg(r.img), cost: r.cost ?? 0 }),
  variants: (r) => ({ ...r, img: fixImg(r.img) }),
  orders: (r) => ({ ...r, items: json(r.items) }),
  settings: (r) => r,
  suppliers: (r) => r,
  purchases: (r) => ({ ...r, items: json(r.items), stocked: Number(r.stocked) !== 0 }),
};

async function main() {
  const sql = connect();
  try {
    const [{ rows }] = await sql<{ rows: number }[]>`
      select (select count(*) from products) + (select count(*) from orders) + (select count(*) from suppliers) as rows`;
    if (Number(rows) > 0 && !replace) {
      throw new Error("Postgres already has data. Run again with --replace to empty it first.");
    }

    const data = Object.fromEntries(TABLES.map((t) => [t, readD1(t).map(convert[t])])) as Record<(typeof TABLES)[number], Row[]>;

    await sql.begin(async (tx) => {
      if (replace) await tx`truncate ${tx(TABLES as unknown as string[])} restart identity`;
      for (const t of TABLES) {
        for (let i = 0; i < data[t].length; i += 500) await tx`insert into ${tx(t)} ${tx(data[t].slice(i, i + 500))}`;
      }
    });
    await resetIdCounters(sql);
    console.log("Copied from D1 (" + source.slice(2) + "): " + TABLES.map((t) => `${t} ${data[t].length}`).join(", "));
  } finally {
    await sql.end();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
