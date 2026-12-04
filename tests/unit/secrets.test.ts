import { afterEach, describe, expect, test } from "vitest";
import { pickSecret } from "@/lib/cloudflare";

const saved = process.env.USERS;
afterEach(() => {
  if (saved === undefined) delete process.env.USERS;
  else process.env.USERS = saved;
});

describe("pickSecret", () => {
  test("uses the Cloudflare secret when it is set (production)", () => {
    process.env.USERS = "from-dotenv";
    expect(pickSecret({ USERS: "from-cloudflare" }, "USERS")).toBe("from-cloudflare");
  });
  test("falls back to .env via process.env (next dev)", () => {
    process.env.USERS = "admin:pw";
    expect(pickSecret({}, "USERS")).toBe("admin:pw");
  });
  test("empty string when set nowhere", () => {
    delete process.env.USERS;
    expect(pickSecret({}, "USERS")).toBe("");
  });
});
