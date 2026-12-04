// Protects admin-only API routes.
import type { NextRequest } from "next/server";
import { getSecret } from "@/lib/cloudflare";
import { json } from "@/lib/http";
import { SESSION_COOKIE, verifyToken } from "./session";

/** Logged-in admin name from the session cookie, or null. */
export async function currentUser(req: NextRequest): Promise<string | null> {
  const token = req.cookies.get(SESSION_COOKIE)?.value || "";
  return verifyToken(token, await getSecret("USERS"));
}

export type Guard = { user: string; error?: undefined } | { user?: undefined; error: Response };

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
  const user = await currentUser(req);
  return user ? { user } : { error: json({ error: "Please log in" }, 401) };
}
