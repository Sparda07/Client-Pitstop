import { describe, expect, test } from "vitest";
import { createToken, verifyToken, isValidLogin } from "@/modules/auth/session";

const SECRET = "admin:admin123,sara:pw";

describe("session tokens", () => {
  test("a fresh token verifies to its user", async () => {
    const t = await createToken("admin", SECRET, 1_000);
    expect(await verifyToken(t, SECRET, 2_000)).toBe("admin");
  });
  test("expired token is rejected", async () => {
    const t = await createToken("admin", SECRET, 0);
    expect(await verifyToken(t, SECRET, 12 * 3600 * 1000 + 1)).toBeNull();
  });
  test("tampered user is rejected", async () => {
    const t = await createToken("admin", SECRET, 0);
    expect(await verifyToken(t.replace("admin", "sara"), SECRET, 1)).toBeNull();
  });
  test("token signed with another secret is rejected", async () => {
    const t = await createToken("admin", "other", 0);
    expect(await verifyToken(t, SECRET, 1)).toBeNull();
  });
  test("garbage is rejected", async () => {
    expect(await verifyToken("", SECRET, 1)).toBeNull();
    expect(await verifyToken("abc", SECRET, 1)).toBeNull();
  });
  test("login list", () => {
    expect(isValidLogin("sara", "pw", SECRET)).toBe(true);
    expect(isValidLogin("sara", "nope", SECRET)).toBe(false);
    expect(isValidLogin("admin", "admin123", "")).toBe(false);
  });
});
