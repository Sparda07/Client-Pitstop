/**
 * POSTs a form's fields as JSON to one of the site's own API routes (/api/bookings, /api/contact).
 * Throws with the server's message (e.g. "Enter a valid email address…") when it is refused.
 */
export async function postForm(url: string, form: HTMLFormElement, extra: Record<string, string> = {}): Promise<void> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), ...extra }),
  });
  if (res.ok) return;
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  throw new Error(data.error || "Not sent");
}
