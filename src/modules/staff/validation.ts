// Checks what the admin sends for team members and profiles.
import { HttpError } from "@/lib/http";
import { clean, normEmail } from "@/lib/sanitize";
import { ROLES, type Profile, type Role } from "./types";

type Body = Record<string, unknown>;
const bad = (m: string) => new HttpError(400, m);

export const MIN_PASSWORD = 4;

export function parseUsername(v: unknown): string {
  const s = String(v ?? "").trim();
  if (!/^[A-Za-z0-9_.-]{3,32}$/.test(s)) throw bad("Username: 3–32 letters, numbers, dots, dashes or underscores, no spaces");
  return s;
}

export function parsePassword(v: unknown, label = "Password"): string {
  const s = String(v ?? "");
  if (s.length < MIN_PASSWORD || s.length > 128) throw bad(`${label} must be at least ${MIN_PASSWORD} characters`);
  return s;
}

export function parseRole(v: unknown): Role {
  if (v === undefined || v === null || v === "") return "admin";
  if (!ROLES.includes(v as Role)) throw bad("Unknown role");
  return v as Role;
}

/** Profile fields; anything not sent becomes empty. */
export function parseProfile(b: Body): Profile {
  const rawEmail = clean(b.email, 120);
  const email = rawEmail ? normEmail(rawEmail) : "";
  if (rawEmail && !email) throw bad("Enter a valid email address");
  const rawAge = String(b.age ?? "").trim();
  let age: number | null = null;
  if (rawAge) {
    age = Number(rawAge);
    if (!Number.isInteger(age) || age < 14 || age > 100) throw bad("Age must be a whole number between 14 and 100");
  }
  return {
    fullName: clean(b.fullName, 80),
    email,
    phone: clean(b.phone, 30),
    age,
    address: clean(b.address, 200),
    about: clean(b.about, 500),
  };
}

/** A new team member, added by a super admin. */
export function parseNewMember(b: Body) {
  return {
    username: parseUsername(b.username),
    password: parsePassword(b.password),
    role: parseRole(b.role),
    ...parseProfile(b),
  };
}

/** "Change my password": the current one and a new one. */
export function parsePasswordChange(b: Body): {
  current: string;
  next: string;
} {
  const current = String(b.current ?? "");
  if (!current) throw bad("Enter your current password");
  return { current, next: parsePassword(b.next, "New password") };
}
