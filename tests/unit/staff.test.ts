import { describe, expect, test } from "vitest";
import { hashPassword, verifyPassword } from "@/modules/staff/password";
import { checkChange } from "@/modules/staff/rules";
import { parseNewMember, parsePasswordChange, parseProfile } from "@/modules/staff/validation";

describe("password hashing", () => {
  test("a hash verifies only its own password", async () => {
    const h = await hashPassword("secret-1");
    expect(h).toMatch(/^pbkdf2\$\d+\$[0-9a-f]{32}\$[0-9a-f]{64}$/);
    expect(h).not.toContain("secret-1");
    expect(await verifyPassword("secret-1", h)).toBe(true);
    expect(await verifyPassword("secret-2", h)).toBe(false);
  });
  test("same password, different salt", async () => {
    expect(await hashPassword("x1x1")).not.toBe(await hashPassword("x1x1"));
  });
  test("broken stored value never verifies", async () => {
    expect(await verifyPassword("a", "")).toBe(false);
    expect(await verifyPassword("a", "plain$text")).toBe(false);
  });
});

describe("new team member", () => {
  test("valid input", () => {
    expect(parseNewMember({ username: " Robin_1 ", password: "abcd", role: "admin", fullName: " Robin ", age: "28", email: "R@x.co" })).toEqual({
      username: "Robin_1",
      password: "abcd",
      role: "admin",
      fullName: "Robin",
      email: "r@x.co",
      phone: "",
      age: 28,
      address: "",
      about: "",
    });
  });
  test("role defaults to admin", () => {
    expect(parseNewMember({ username: "abc", password: "1234" }).role).toBe("admin");
  });
  test("rejects bad username, short password, unknown role", () => {
    expect(() => parseNewMember({ username: "a b", password: "1234" })).toThrow(/username/i);
    expect(() => parseNewMember({ username: "ab", password: "1234" })).toThrow(/username/i);
    expect(() => parseNewMember({ username: "abc", password: "123" })).toThrow(/password/i);
    expect(() => parseNewMember({ username: "abc", password: "1234", role: "owner" })).toThrow(/role/i);
  });
});

describe("profile", () => {
  test("trims fields, empty age = null", () => {
    expect(parseProfile({ fullName: " Rana ", email: "", phone: " 017 ", age: "", address: "Mirpur", about: "Hi" })).toEqual({
      fullName: "Rana",
      email: "",
      phone: "017",
      age: null,
      address: "Mirpur",
      about: "Hi",
    });
  });
  test("rejects a bad email or age", () => {
    expect(() => parseProfile({ email: "nope" })).toThrow(/email/i);
    expect(() => parseProfile({ age: "7" })).toThrow(/age/i);
    expect(() => parseProfile({ age: "abc" })).toThrow(/age/i);
  });
  test("password change needs the current one and a new one", () => {
    expect(parsePasswordChange({ current: "old1", next: "new1" })).toEqual({ current: "old1", next: "new1" });
    expect(() => parsePasswordChange({ current: "", next: "new1" })).toThrow(/current/i);
    expect(() => parsePasswordChange({ current: "old1", next: "abc" })).toThrow(/password/i);
  });
});

describe("team rules", () => {
  const supers = 2;
  test("nobody can demote, block or delete themselves", () => {
    expect(checkChange({ self: true, targetRole: "super", change: { role: "admin" }, activeSupers: supers })).toMatch(/your own/i);
    expect(checkChange({ self: true, targetRole: "super", change: { active: false }, activeSupers: supers })).toMatch(/your own/i);
    expect(checkChange({ self: true, targetRole: "super", change: "delete", activeSupers: supers })).toMatch(/your own/i);
  });
  test("the last super admin stays", () => {
    expect(checkChange({ self: false, targetRole: "super", change: { role: "admin" }, activeSupers: 1 })).toMatch(/last super admin/i);
    expect(checkChange({ self: false, targetRole: "super", change: "delete", activeSupers: 1 })).toMatch(/last super admin/i);
  });
  test("ordinary changes are fine", () => {
    expect(checkChange({ self: false, targetRole: "admin", change: { active: false }, activeSupers: 1 })).toBeNull();
    expect(checkChange({ self: false, targetRole: "admin", change: "delete", activeSupers: 1 })).toBeNull();
    expect(checkChange({ self: false, targetRole: "super", change: { role: "admin" }, activeSupers: 2 })).toBeNull();
    expect(checkChange({ self: true, targetRole: "super", change: { role: "super" }, activeSupers: 1 })).toBeNull();
  });
});
