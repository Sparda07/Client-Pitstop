import type { NextRequest } from "next/server";
import { handle, json, readJson } from "@/lib/http";
import { requireUser } from "@/modules/auth/guard";
import { listBookings, saveBooking } from "@/modules/bookings/service";
import { parseBooking } from "@/modules/contact/validation";
import { bookingEmails } from "@/modules/email/templates";
import { sendLater, shopInbox } from "@/modules/email/send";

// Admin: newest 300 bookings.
export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  return json(await listBookings());
}

// Public: service booking. Saved, then emailed to the shop with a confirmation to the customer.
export async function POST(req: Request) {
  const b = await readJson(req);
  if (!b) return json({ error: "Bad request" }, 400);
  if (b.website) return json({ ok: true }); // hidden bot trap
  return handle(async () => {
    const booking = await saveBooking(parseBooking(b));
    const { customer, shop } = bookingEmails(booking, await shopInbox());
    sendLater(shop, customer);
    return json({ ok: true });
  });
}
