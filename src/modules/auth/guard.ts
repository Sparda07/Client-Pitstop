// Protects admin-only API routes.
import type { NextRequest } from "next/server";
import { getSecret } from "@/lib/cloudflare";
import { json } from "@/lib/http";
import { findMe } from "@/modules/staff/service";
import type { Me } from "@/modules/staff/types";
import { SESSION_COOKIE, verifyToken } from "./session";

/** The logged-in team member from the session cookie, or null (no session, or the account was removed or blocked). */
export async function currentMe(req: NextRequest): Promise<Me | null> {
  const users = await getSecret("USERS");
  const name = await verifyToken(req.cookies.get(SESSION_COOKIE)?.value || "", users);
  return name ? findMe(name, users) : null;
}

export type Guard = { user: string; me: Me; error?: undefined } | { user?: undefined; me?: undefined; error: Response };

/**
 * Use at the top of every admin-only route:
 *   const auth = await requireUser(req); if (auth.error) return auth.error;
 * Blocks writes coming from other websites, then checks the session.
 */
export async function requireUser(req: NextRequest): Promise<Guard> {
  if (!["GET", "HEAD"].includes(req.method)) {
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== new URL(req.url).host) return { error: json({ error: "Blocked" }, 403) };
  }
  const me = await currentMe(req);
  return me ? { user: me.user, me } : { error: json({ error: "Please log in" }, 401) };
}

/** Like requireUser, but only a super admin gets through. */
export async function requireSuper(req: NextRequest): Promise<Guard> {
  const auth = await requireUser(req);
  if (auth.error || auth.me.role === "super") return auth;
  return { error: json({ error: "Only a super admin can do this" }, 403) };
}
