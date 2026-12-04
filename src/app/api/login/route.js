import { NextResponse } from "next/server";
import { checkLogin, makeToken, COOKIE, SESSION_SECONDS } from "@/lib/auth";

export async function POST(req) {
  const { user, password } = await req.json().catch(() => ({}));
  const name = String(user || "").trim();
  if (!name || !password || !(await checkLogin(name, String(password)))) {
    return NextResponse.json({ error: "Wrong name or password" }, { status: 401 });
  }
  const res = NextResponse.json({ user: name });
  res.cookies.set(COOKIE, await makeToken(name), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: SESSION_SECONDS });
  return res;
}
