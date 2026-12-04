import { json, readUser } from "@/lib/auth";

export async function GET(req) {
  const user = await readUser(req);
  return user ? json({ user }) : json({ error: "Please log in" }, 401);
}
