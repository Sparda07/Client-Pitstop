import { handle, json, readJson } from "@/lib/http";
import { parseMessage } from "@/modules/contact/validation";
import { messageEmails } from "@/modules/email/templates";
import { sendLater, shopInbox } from "@/modules/email/send";

// Public: contact form, "ask a question", enquiries about a bike or product. Emails the shop (and a copy to the sender).
export async function POST(req: Request) {
  const b = await readJson(req);
  if (!b) return json({ error: "Bad request" }, 400);
  if (b.website) return json({ ok: true }); // hidden bot trap: look successful, send nothing
  return handle(async () => {
    const { customer, shop } = messageEmails(parseMessage(b), await shopInbox());
    sendLater(shop, customer);
    return json({ ok: true });
  });
}
