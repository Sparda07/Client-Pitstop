import { NextResponse } from "next/server";
import { getSecret } from "@/lib/cloudflare";
import { readJson } from "@/lib/http";
import { createToken, isValidLogin, sessionCookie } from "@/modules/auth/session";

export async function POST(req: Request) {
  const b = (await readJson(req)) ?? {};
  const name = String(b.user || "").trim();
  const USERS = await getSecret("USERS");
  if (!name || !b.password || !isValidLogin(name, String(b.password), USERS)) {
    return NextResponse.json({ error: "Wrong name or password" }, { status: 401 });
  }
  const res = NextResponse.json({ user: name });
  res.cookies.set(sessionCookie(await createToken(name, USERS)));
  return res;
}
