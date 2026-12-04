import { SITE } from "@/config/site";

/**
 * Emails a form's fields to SITE.formEmail through formsubmit.co.
 * Throws when the message could not be sent.
 */
export async function sendForm(form: HTMLFormElement): Promise<void> {
  const res = await fetch("https://formsubmit.co/ajax/" + SITE.formEmail, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(Object.fromEntries(new FormData(form))),
  });
  const data = await res.json();
  if (!res.ok || data.success === false || data.success === "false") throw new Error(data.message || "Not sent");
}
