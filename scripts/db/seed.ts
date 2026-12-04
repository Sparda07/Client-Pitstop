// npm run db:seed — wipes the LOCAL database and loads the demo data used for screenshots.
import { readFileSync } from "node:fs";
import { connect, databaseUrl, isLocal, resetIdCounters } from "./env";

async function main() {
  const url = databaseUrl();
  if (!isLocal(url)) {
    console.error("db:seed deletes every row, so it only runs on the local database (npm run db:local).");
    process.exit(1);
  }
  const sql = connect(url);
  try {
    await sql.unsafe(readFileSync("tests/fixtures/seed.sql", "utf8")).simple();
    await resetIdCounters(sql);
    console.log("Demo data loaded.");
  } finally {
    await sql.end();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
