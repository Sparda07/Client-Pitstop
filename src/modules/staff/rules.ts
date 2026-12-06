// Team safety rules: nobody locks themselves out, and there is always an active super admin.
import type { Role } from "./types";

export type Change = { role?: Role; active?: boolean } | "delete";

/** An error message when the change is not allowed, otherwise null. */
export function checkChange({
  self,
  targetRole,
  change,
  activeSupers,
}: {
  self: boolean;
  targetRole: Role;
  change: Change;
  activeSupers: number;
}): string | null {
  const removes = change === "delete" || change.active === false || (change.role !== undefined && change.role !== "super");
  if (!removes) return null;
  if (self) return "You can't remove, block or demote your own account";
  if (targetRole === "super" && activeSupers <= 1) return "This is the last super admin – make someone else super admin first";
  return null;
}
