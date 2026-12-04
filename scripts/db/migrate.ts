// npm run db:migrate — applies the SQL files in drizzle/ that the database does not have yet.
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { connect, databaseUrl, isLocal } from "./env";

async function main() {
  const url = databaseUrl();
  const sql = connect(url);
  try {
    await migrate(drizzle(sql), { migrationsFolder: "drizzle" });
    console.log(`Migrations applied (${isLocal(url) ? "local database" : new URL(url).hostname}).`);
  } finally {
    await sql.end();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
