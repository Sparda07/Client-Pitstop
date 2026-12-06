// Admin team: login check, the team list (super admin) and each member's own profile.
import { and, asc, count, eq, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { staff, type StaffRow } from "@/db/schema";
import { HttpError } from "@/lib/http";
import { isValidLogin } from "@/modules/auth/session";
import { deletePhoto, savePhoto } from "@/modules/media/repository";
import { avatarKey, isJpeg, MAX_AVATAR_BYTES } from "./avatar";
import { hashPassword, verifyPassword } from "./password";
import { checkChange, type Change } from "./rules";
import type { Me, Member, Profile, Role } from "./types";
import { parsePassword, parseProfile, parseRole } from "./validation";

const nowUtc = sql`(now() at time zone 'utc')`;
const byName = (username: string) => sql`lower(${staff.username}) = lower(${username})`;

export const toMember = (r: StaffRow): Member => ({
  id: r.id,
  username: r.username,
  role: r.role as Role,
  active: r.active,
  avatar: r.avatar,
  fullName: r.fullName,
  email: r.email,
  phone: r.phone,
  age: r.age,
  address: r.address,
  about: r.about,
  created_at: r.createdAt,
  last_login: r.lastLogin,
});

const toMe = (r: StaffRow): Me => ({
  id: r.id,
  user: r.username,
  role: r.role as Role,
  name: r.fullName || r.username,
  avatar: r.avatar,
});

async function teamSize(): Promise<number> {
  const db = await getDb();
  const [{ n }] = await db.select({ n: count() }).from(staff);
  return n;
}

/** The team member with this username (blocked ones too), or undefined. */
async function byUsername(username: string): Promise<StaffRow | undefined> {
  const db = await getDb();
  const [row] = await db.select().from(staff).where(byName(username)).limit(1);
  return row;
}

const setupLogin = (username: string): Me => ({ id: null, user: username, role: "super", name: username, avatar: "" });

/**
 * Checks a login. Team members log in with their own password.
 * Only while the team is still empty, the USERS secret works instead (as a super admin) so the first login is possible.
 */
export async function authenticate(username: string, password: string, usersSecret: string): Promise<Me | null> {
  const row = await byUsername(username);
  if (row) {
    if (!row.active || !(await verifyPassword(password, row.passwordHash))) return null;
    const db = await getDb();
    await db.update(staff).set({ lastLogin: nowUtc }).where(eq(staff.id, row.id));
    return toMe(row);
  }
  return isValidLogin(username, password, usersSecret) && (await teamSize()) === 0 ? setupLogin(username) : null;
}

/**
 * The person behind a valid session name, or null when they were removed or blocked since logging in.
 * Runs on every admin request, so the usual case is a single query.
 */
export async function findMe(username: string, usersSecret: string): Promise<Me | null> {
  const row = await byUsername(username);
  if (row) return row.active ? toMe(row) : null;
  const listed = String(usersSecret || "")
    .split(",")
    .some((e) => e.trim().split(":")[0] === username);
  return listed && (await teamSize()) === 0 ? setupLogin(username) : null;
}

async function getRow(id: number): Promise<StaffRow> {
  const db = await getDb();
  const [row] = await db.select().from(staff).where(eq(staff.id, id)).limit(1);
  if (!row) throw new HttpError(404, "Team member not found");
  return row;
}

async function usernameTaken(username: string): Promise<boolean> {
  const db = await getDb();
  return (await db.select({ id: staff.id }).from(staff).where(byName(username)).limit(1)).length > 0;
}

async function activeSupers(): Promise<number> {
  const db = await getDb();
  const [{ n }] = await db
    .select({ n: count() })
    .from(staff)
    .where(and(eq(staff.role, "super"), eq(staff.active, true)));
  return n;
}

// ---- team (super admin) ----

export async function listTeam(): Promise<Member[]> {
  const db = await getDb();
  return (await db.select().from(staff).orderBy(asc(staff.id))).map(toMember);
}

export async function addMember(m: Profile & { username: string; password: string; role: Role }): Promise<Member> {
  if (await usernameTaken(m.username)) throw new HttpError(409, "That username is already taken");
  const { password, ...rest } = m;
  const db = await getDb();
  const [row] = await db
    .insert(staff)
    .values({ ...rest, passwordHash: await hashPassword(password) })
    .returning();
  return toMember(row);
}

/** Super admin edits someone: role, blocked/active, a new password and/or profile fields. */
export async function updateMember(me: Me, id: number, b: Record<string, unknown>): Promise<Member> {
  const row = await getRow(id);
  const change: { role?: Role; active?: boolean } = {};
  if (b.role !== undefined) change.role = parseRole(b.role);
  if (b.active !== undefined) change.active = Boolean(b.active);
  const problem = checkChange({
    self: me.id === id,
    targetRole: row.role as Role,
    change,
    activeSupers: await activeSupers(),
  });
  if (problem) throw new HttpError(400, problem);

  const set: Partial<typeof staff.$inferInsert> = { ...change };
  if (b.password !== undefined && b.password !== "") set.passwordHash = await hashPassword(parsePassword(b.password));
  if (b.profile && typeof b.profile === "object") Object.assign(set, parseProfile(b.profile as Record<string, unknown>));
  if (!Object.keys(set).length) return toMember(row);
  const db = await getDb();
  const [updated] = await db.update(staff).set(set).where(eq(staff.id, id)).returning();
  return toMember(updated);
}

export async function removeMember(me: Me, id: number): Promise<void> {
  const row = await getRow(id);
  const problem = checkChange({
    self: me.id === id,
    targetRole: row.role as Role,
    change: "delete" satisfies Change,
    activeSupers: await activeSupers(),
  });
  if (problem) throw new HttpError(400, problem);
  const db = await getDb();
  await db.delete(staff).where(eq(staff.id, id));
}

// ---- own profile ----

/** Team members have a saved profile; the fallback USERS login does not. */
function ownId(me: Me): number {
  if (me.id === null) throw new HttpError(400, "Add yourself as a team member first (Team → Add member), then log in with that account");
  return me.id;
}

export async function getProfile(me: Me): Promise<Member> {
  return toMember(await getRow(ownId(me)));
}

export async function saveProfile(me: Me, p: Profile): Promise<Member> {
  const db = await getDb();
  const [row] = await db
    .update(staff)
    .set(p)
    .where(eq(staff.id, ownId(me)))
    .returning();
  return toMember(row);
}

export async function changeOwnPassword(me: Me, current: string, next: string): Promise<void> {
  const row = await getRow(ownId(me));
  if (!(await verifyPassword(current, row.passwordHash))) throw new HttpError(400, "Your current password is not right");
  const db = await getDb();
  await db
    .update(staff)
    .set({ passwordHash: await hashPassword(next) })
    .where(eq(staff.id, row.id));
}

/** Replaces the own profile picture with a square JPEG made in the browser; the old one is deleted. */
export async function setOwnAvatar(me: Me, data: ArrayBuffer): Promise<Member> {
  const row = await getRow(ownId(me));
  if (!data.byteLength) throw new HttpError(400, "No image received");
  if (data.byteLength > MAX_AVATAR_BYTES) throw new HttpError(413, "Image too large");
  if (!isJpeg(data)) throw new HttpError(400, "Please choose a photo (JPEG)");
  const url = await savePhoto(data, `avatar-${row.id}-${crypto.randomUUID()}.jpg`);
  const db = await getDb();
  const [updated] = await db.update(staff).set({ avatar: url }).where(eq(staff.id, row.id)).returning();
  await dropAvatar(row.avatar);
  return toMember(updated);
}

/** Removes the own profile picture (initials are shown again). */
export async function clearOwnAvatar(me: Me): Promise<Member> {
  const row = await getRow(ownId(me));
  const db = await getDb();
  const [updated] = await db.update(staff).set({ avatar: "" }).where(eq(staff.id, row.id)).returning();
  await dropAvatar(row.avatar);
  return toMember(updated);
}

/** Deletes an old picture from R2; a failure only leaves an unused file behind, so it is logged, not shown. */
async function dropAvatar(url: string): Promise<void> {
  const key = avatarKey(url);
  if (!key) return;
  try {
    await deletePhoto(key);
  } catch (e) {
    console.error("[avatar] could not delete", key, e);
  }
}
