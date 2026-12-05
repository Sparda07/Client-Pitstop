import { SITE } from "@/config/site";
import { isIsoDate, weekday } from "@/lib/calendar";
import { todayDhaka } from "@/lib/dates";
import { HttpError } from "@/lib/http";
import { clean, normEmail, normPhone } from "@/lib/sanitize";
import type { BookingRequest, Message } from "@/modules/email/templates";
import { bookableServices } from "@/modules/services/bookable";

const bad = (m: string) => new HttpError(400, m);
type Body = Record<string, unknown>;

/** Contact form / "ask a question" body → clean message. */
export function parseMessage(b: Body): Message {
  const m = { name: clean(b.name, 80), email: normEmail(b.email), phone: clean(b.phone, 30), message: clean(b.message, 3000), topic: clean(b.topic, 160) };
  if (!m.name) throw bad("Please enter your name");
  if (!m.email) throw bad("Enter a valid email address so we can reply");
  if (!m.message) throw bad("Please write your message");
  return m;
}

/** Booking form body → clean booking. */
export function parseBooking(b: Body): BookingRequest {
  const date = isIsoDate(b.date) ? b.date : "";
  const r = {
    name: clean(b.name, 80), phone: normPhone(b.phone), email: normEmail(b.email), bike: clean(b.bike, 80),
    service: clean(b.service, 80), date, details: clean(b.details, 1000),
  };
  if (!r.name || !r.bike) throw bad("Please fill in your name and bike");
  if (!r.phone) throw bad("Enter a valid mobile number like 01XXXXXXXXX");
  if (!r.email) throw bad("Enter a valid email address – we send your confirmation there");
  if (!bookableServices().includes(r.service)) throw bad("Choose a service");
  if (date && date < todayDhaka()) throw bad("Choose today or a later date");
  if (date && SITE.closedDays.includes(weekday(date))) throw bad("We are closed that day – please choose another date");
  return r;
}
