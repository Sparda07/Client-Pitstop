import { afterEach, describe, expect, test, vi } from "vitest";

vi.mock("@/lib/cloudflare", () => ({ getSecret: async (k: string) => ({ RESEND_API_KEY: "re_test", EMAIL_FROM: "Shop <a@b.co>" })[k] }));
vi.mock("next/server", () => ({ after: () => {} }));

const { sendEmail, toBase64 } = await import("@/modules/email/send");
const mail = { to: "c@d.co", subject: "Hi", html: "<p>Hi</p>", text: "Hi" };

afterEach(() => vi.unstubAllGlobals());

describe("sendEmail attachments", () => {
  test("attachments are posted to Resend", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await sendEmail({ ...mail, attach: async () => [{ filename: "a.pdf", content: "QQ==" }] })).toBe("sent");
    const body = JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(body.attachments[0].filename).toBe("a.pdf");
  });
  test("a failing attachment still sends the email without it", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await sendEmail({ ...mail, attach: async () => { throw new Error("pdf broke"); } })).toBe("sent");
    const body = JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(body.attachments).toBeUndefined();
  });
  test("toBase64", () => {
    expect(toBase64(new Uint8Array([72, 105]))).toBe("SGk=");
  });
});
