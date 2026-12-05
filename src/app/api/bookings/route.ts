import { handle, json, readJson } from "@/lib/http";
import { parseBooking } from "@/modules/contact/validation";
import { bookingEmails } from "@/modules/email/templates";
import { sendLater, shopInbox } from "@/modules/email/send";

// Public: service booking. Emails the booking to the shop and a confirmation to the customer.
export async function POST(req: Request) {
  const b = await readJson(req);
  if (!b) return json({ error: "Bad request" }, 400);
  if (b.website) return json({ ok: true }); // hidden bot trap
  return handle(async () => {
    const { customer, shop } = bookingEmails(parseBooking(b), await shopInbox());
    sendLater(shop, customer);
    return json({ ok: true });
  });
}
