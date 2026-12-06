import { NextResponse } from "next/server";
import { getSecret } from "@/lib/cloudflare";
import { readJson } from "@/lib/http";
import { createToken, sessionCookie } from "@/modules/auth/session";
import { authenticate } from "@/modules/staff/service";

export async function POST(req: Request) {
  const b = (await readJson(req)) ?? {};
  const name = String(b.user || "").trim();
  const USERS = await getSecret("USERS");
  const me = name && b.password ? await authenticate(name, String(b.password), USERS) : null;
  if (!me) return NextResponse.json({ error: "Wrong name or password" }, { status: 401 });
  const res = NextResponse.json(me);
  res.cookies.set(sessionCookie(await createToken(me.user, USERS)));
  return res;
}
