import { afterEach, describe, expect, test, vi } from "vitest";
import { loadInvoiceAssets } from "@/modules/invoices/assets";

afterEach(() => vi.unstubAllGlobals());

describe("invoice assets", () => {
  test("a request from another host never changes the files used for the real site", async () => {
    vi.stubGlobal("fetch", async (u: URL) => new Response(new Uint8Array([u.host === "evil.test" ? 6 : 1])));
    await loadInvoiceAssets("https://evil.test"); // first caller after a restart sends a forged Host
    const real = await loadInvoiceAssets("https://pitstop.test");
    expect([real.regular[0], real.bold[0], real.logo?.[0]]).toEqual([1, 1, 1]);
  });
});
