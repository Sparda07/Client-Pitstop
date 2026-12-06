// npm run staff:add -- <username> <super|admin> ["Full name"]
// Adds an admin team member (or sets a new password and role if the username already exists).
// The password is read from the STAFF_PASSWORD environment variable so it is not saved in any file; it is stored hashed.
// Usually you add people in the admin under Team → Add member; this script is for the first super admin or a lost password.
import { hashPassword } from "../../src/modules/staff/password";
import { parsePassword, parseRole, parseUsername } from "../../src/modules/staff/validation";
import { connect, databaseUrl, isLocal } from "./env";

async function main() {
  const [rawName, rawRole, fullName = ""] = process.argv.slice(2);
  const username = parseUsername(rawName);
  const role = parseRole(rawRole);
  const password = parsePassword(process.env.STAFF_PASSWORD);
  const url = databaseUrl();
  const sql = connect(url);
  try {
    const hash = await hashPassword(password);
    const [old] = await sql`select id from staff where lower(username) = lower(${username})`;
    if (old) {
      await sql`update staff set password_hash = ${hash}, role = ${role}, active = true where id = ${old.id}`;
      console.log(`Updated ${username} (${role}) in the ${isLocal(url) ? "local" : "Supabase"} database.`);
    } else {
      await sql`insert into staff (username, password_hash, role, full_name) values (${username}, ${hash}, ${role}, ${fullName})`;
      console.log(`Added ${username} (${role}) to the ${isLocal(url) ? "local" : "Supabase"} database.`);
    }
  } finally {
    await sql.end();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
