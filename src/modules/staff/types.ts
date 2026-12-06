/** "super" = super admin (can also manage the team), "admin" = everything else in the admin. */
export type Role = "super" | "admin";
export const ROLES: Role[] = ["super", "admin"];
export const ROLE_LABEL: Record<Role, string> = {
  super: "Super admin",
  admin: "Admin",
};

/** Profile fields every team member can edit for themselves. */
export interface Profile {
  fullName: string;
  email: string;
  phone: string;
  /** years, or null when not given */
  age: number | null;
  address: string;
  about: string;
}

/** A team member as the admin sees it (never includes the password hash). */
export interface Member extends Profile {
  id: number;
  username: string;
  role: Role;
  active: boolean;
  /** profile picture URL, "" = none (initials are shown) */
  avatar: string;
  /** stored UTC "YYYY-MM-DD HH:MM:SS" */
  created_at: string;
  last_login: string | null;
}

/** The logged-in person. id is null for the fallback login from the USERS secret (used only while the team is empty). */
export interface Me {
  id: number | null;
  user: string;
  role: Role;
  name: string;
  /** profile picture URL, "" = none */
  avatar: string;
}
