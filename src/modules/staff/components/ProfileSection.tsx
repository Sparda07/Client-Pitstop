"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Icon } from "@/components/admin/icons";
import { btn } from "@/components/admin/styles";
import { formatDateTime, formatDay } from "@/lib/dates";
import { FormSkeleton } from "@/components/admin/Skeleton";
import { api, errorText, peek, type Toast } from "@/modules/admin/api-client";
import { ROLE_LABEL, type Me, type Member } from "../types";
import { AvatarPicker } from "./AvatarPicker";
import { ProfileFields } from "./ProfileFields";

const card = "rounded-[16px] border border-line bg-panel p-6 max-[560px]:p-4";

/** "My profile": every team member's own details and password. */
export function ProfileSection({ me, toast, onMeChange }: { me: Me; toast: Toast; onMeChange: (patch: Partial<Me>) => void }) {
  const [p, setP] = useState<Member | null>(() => peek<Member>("/profile") ?? null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (me.id === null) return;
    api<Member>("/profile")
      .then(setP)
      .catch((e) => toast(errorText(e), true));
  }, [me.id, toast]);

  if (me.id === null)
    return (
      <div className={`${card} max-w-[640px]`}>
        <h2 className="mb-2 text-[1.1rem] font-semibold">No profile yet</h2>
        <p className="text-soft">You logged in with the setup login. Add yourself under Team → Add member, then log in with that username to get a profile.</p>
      </div>
    );
  if (!p) return <FormSkeleton fields={5} />;

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    try {
      const saved = await api<Member>("/profile", {
        method: "PUT",
        body: Object.fromEntries(new FormData(e.currentTarget)),
      });
      setP(saved);
      onMeChange({ name: saved.fullName || saved.username });
      toast("Profile saved");
    } catch (err) {
      toast(errorText(err), true);
    }
    setBusy(false);
  }

  async function changePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (d.next !== d.again) return toast("The two new passwords are not the same", true);
    try {
      await api("/profile/password", {
        method: "POST",
        body: { current: d.current, next: d.next },
      });
      form.reset();
      toast("Password changed");
    } catch (err) {
      toast(errorText(err), true);
    }
  }

  const name = p.fullName || p.username;
  return (
    <div className="grid max-w-[880px] gap-5">
      {/* who am I */}
      <div className={`${card} relative overflow-hidden`}>
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-brand/10 blur-[70px]" />
        <div className="relative flex flex-wrap items-center gap-5">
          <AvatarPicker
            member={p}
            toast={toast}
            onSaved={(m) => {
              setP(m);
              onMeChange({ avatar: m.avatar });
            }}
          />
          <div className="grid min-w-0 flex-1 gap-1">
            <h2 className="truncate text-[1.5rem] font-semibold">{name}</h2>
            <p className="text-[.9rem] text-muted">@{p.username}</p>
            <div className="mt-1 flex flex-wrap gap-2 text-[.78rem]">
              <span className={`rounded-full px-2.5 py-0.5 font-semibold ${p.role === "super" ? "bg-brand text-black" : "border border-line text-soft"}`}>
                {ROLE_LABEL[p.role]}
              </span>
              <span className="rounded-full border border-line px-2.5 py-0.5 text-muted">Member since {formatDay(p.created_at)}</span>
              {p.last_login ? (
                <span className="rounded-full border border-line px-2.5 py-0.5 text-muted">Last login {formatDateTime(p.last_login)}</span>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[1.4fr_1fr] items-start gap-5 max-[900px]:grid-cols-1">
        <form onSubmit={save} className={`${card} grid gap-[.9rem]`}>
          <h3 className="flex items-center gap-2 text-[1rem] font-semibold">
            <Icon name="profile" className="h-[18px] w-[18px] text-brand" /> Personal details
          </h3>
          <ProfileFields value={p} />
          <button className={`${btn} justify-self-start`} type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save profile"}
          </button>
        </form>

        <form onSubmit={changePassword} className={`${card} grid gap-[.9rem]`}>
          <h3 className="flex items-center gap-2 text-[1rem] font-semibold">
            <Icon name="key" className="h-[18px] w-[18px] text-brand" /> Change password
          </h3>
          <label>
            Current password
            <input name="current" type="password" autoComplete="current-password" required />
          </label>
          <label>
            New password
            <input name="next" type="password" autoComplete="new-password" minLength={4} required />
          </label>
          <label>
            New password again
            <input name="again" type="password" autoComplete="new-password" minLength={4} required />
          </label>
          <button className={`${btn} justify-self-start`} type="submit">
            Change password
          </button>
        </form>
      </div>
    </div>
  );
}
