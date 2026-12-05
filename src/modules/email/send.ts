// Sends email through Resend (https://resend.com). Needs RESEND_API_KEY and EMAIL_FROM
// (.env locally, `wrangler secret put` / Vercel environment variables in production).
import { after } from "next/server";
import { SITE } from "@/config/site";
import { getSecret } from "@/lib/cloudflare";
import type { Email } from "./templates";

/** Where alerts for the shop go. */
export async function shopInbox(): Promise<string> {
  return (await getSecret("SHOP_EMAIL")) || SITE.formEmail;
}

/** Sends one email now. Without an API key it only logs (handy in development). */
export async function sendEmail(m: Email): Promise<"sent" | "skipped"> {
  const key = await getSecret("RESEND_API_KEY");
  const from = await getSecret("EMAIL_FROM");
  if (!key || !from) {
    console.warn(`[email] not set up (RESEND_API_KEY / EMAIL_FROM) – skipped "${m.subject}" to ${m.to}`);
    return "skipped";
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [m.to], subject: m.subject, html: m.html, text: m.text, ...(m.replyTo ? { reply_to: m.replyTo } : {}) }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return "sent";
}

/**
 * Sends after the response has gone out, so the visitor never waits and an email problem
 * never breaks an order or a form. Failures are logged.
 */
export function sendLater(...emails: (Email | null)[]): void {
  after(async () => {
    for (const m of emails) {
      if (!m) continue;
      try {
        await sendEmail(m);
      } catch (e) {
        console.error("[email] failed:", m.subject, e);
      }
    }
  });
}
