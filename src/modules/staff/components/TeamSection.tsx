"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Icon } from "@/components/admin/icons";
import { Panel } from "@/components/admin/Panel";
import { btn, danger, ghost, select } from "@/components/admin/styles";
import { formatDateTime } from "@/lib/dates";
import { CardsSkeleton } from "@/components/admin/Skeleton";
import { api, errorText, peek, type Toast } from "@/modules/admin/api-client";
import { ROLE_LABEL, ROLES, type Me, type Member } from "../types";
import { Avatar, ProfileFields } from "./ProfileFields";

/** Team (super admin only): who can log in to the admin, their roles, and adding / editing / removing people. */
export function TeamSection({ me, toast }: { me: Me; toast: Toast }) {
  const [team, setTeam] = useState<Member[] | null>(() => peek<Member[]>("/team") ?? null);
  const [panel, setPanel] = useState<Member | "new" | null>(null);

  const load = useCallback(() => {
    api<Member[]>("/team")
      .then(setTeam)
      .catch((e) => toast(errorText(e), true));
  }, [toast]);
  useEffect(load, [load]);

  async function remove(m: Member) {
    if (!confirm(`Remove ${m.fullName || m.username} from the team? They will not be able to log in any more.`)) return;
    try {
      await api(`/team/${m.id}`, { method: "DELETE" });
      setTeam((t) => t?.filter((x) => x.id !== m.id) ?? t);
      setPanel(null);
      toast("Removed from the team");
    } catch (e) {
      toast(errorText(e), true);
    }
  }

  return (
    <section className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[60ch] text-[.92rem] text-soft">
          Everyone here can log in to the admin. <b className="text-ink">Super admins</b> can also add, edit and remove team members.
        </p>
        <button className={`${btn} inline-flex items-center gap-2`} onClick={() => setPanel("new")}>
          <Icon name="plus" /> Add member
        </button>
      </div>

      {me.id === null ? (
        <p className="rounded-[12px] border border-brand/30 bg-brand/10 px-4 py-3 text-[.9rem] text-ink">
          You are using the setup login. Once you add the first team member, only team members can log in – so add yourself first.
        </p>
      ) : null}

      <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
        {team === null ? (
          <div className="col-span-full">
            <CardsSkeleton cards={3} className="h-[150px]" />
          </div>
        ) : team.length === 0 ? (
          <p className="col-span-full py-12 text-center text-muted">No team members yet.</p>
        ) : (
          <AnimatePresence initial={false}>
            {team.map((m, i) => {
              const self = m.id === me.id;
              return (
                <motion.article
                  key={m.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25, delay: Math.min(i, 6) * 0.04 }}
                  className={`relative grid gap-3 rounded-[16px] border bg-panel p-5 ${m.active ? "border-line" : "border-dashed border-line opacity-60"}`}
                >
                  <div className="flex items-center gap-3">
                    <Avatar name={m.fullName || m.username} src={m.avatar} size="h-12 w-12 text-[1.05rem]" />
                    <div className="grid min-w-0 flex-1">
                      <b className="truncate font-semibold text-ink">
                        {m.fullName || m.username}
                        {self ? <span className="ml-2 text-[.72rem] font-medium text-brand">(you)</span> : null}
                      </b>
                      <span className="truncate text-[.82rem] text-muted">@{m.username}</span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[.72rem] font-semibold whitespace-nowrap ${m.role === "super" ? "bg-brand text-black" : "border border-line text-soft"}`}
                    >
                      {ROLE_LABEL[m.role]}
                    </span>
                  </div>
                  <div className="grid gap-0.5 text-[.85rem] text-soft">
                    {m.email ? <span className="truncate">{m.email}</span> : null}
                    {m.phone ? <span>{m.phone}</span> : null}
                    <span className="text-[.78rem] text-muted">
                      {!m.active ? "Blocked – cannot log in" : m.last_login ? `Last login ${formatDateTime(m.last_login)}` : "Has not logged in yet"}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button className={ghost} onClick={() => setPanel(m)}>
                      Edit
                    </button>
                    {!self ? (
                      <button className={`${ghost} hover:!border-danger hover:!text-danger`} onClick={() => remove(m)} aria-label={`Remove ${m.username}`}>
                        Remove
                      </button>
                    ) : null}
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {panel ? (
        <MemberPanel
          member={panel === "new" ? null : panel}
          self={panel !== "new" && panel.id === me.id}
          toast={toast}
          onClose={() => setPanel(null)}
          onRemove={remove}
          onSaved={(m) => {
            setTeam((t) => (t?.some((x) => x.id === m.id) ? t.map((x) => (x.id === m.id ? m : x)) : [...(t ?? []), m]));
            setPanel(null);
          }}
        />
      ) : null}
    </section>
  );
}

/** Side panel to add a member, or edit one (role, blocked, new password, profile). */
function MemberPanel({
  member,
  self,
  toast,
  onClose,
  onSaved,
  onRemove,
}: {
  member: Member | null;
  self: boolean;
  toast: Toast;
  onClose: () => void;
  onSaved: (m: Member) => void;
  onRemove: (m: Member) => void;
}) {
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    try {
      const saved = member
        ? await api<Member>(`/team/${member.id}`, {
            method: "PATCH",
            body: {
              ...(self ? {} : { role: d.role, active: d.active === "on" }),
              password: d.password || undefined,
              profile: {
                fullName: d.fullName,
                age: d.age,
                email: d.email,
                phone: d.phone,
                address: d.address,
                about: d.about,
              },
            },
          })
        : await api<Member>("/team", { method: "POST", body: d });
      toast(member ? "Saved" : `${saved.fullName || saved.username} can now log in`);
      onSaved(saved);
    } catch (err) {
      toast(errorText(err), true);
    }
    setBusy(false);
  }

  return (
    <Panel title={member ? `Edit ${member.fullName || member.username}` : "Add team member"} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-[.9rem]">
        <div className="grid grid-cols-2 gap-[.8rem] max-[480px]:grid-cols-1">
          <label>
            Username
            {member ? (
              <input value={member.username} disabled className="opacity-60" />
            ) : (
              <input name="username" required minLength={3} maxLength={32} pattern="[A-Za-z0-9_.\-]+" autoComplete="off" placeholder="e.g. RHRobin" />
            )}
          </label>
          <label>
            {member ? "New password (optional)" : "Password"}
            <input
              name="password"
              type="password"
              minLength={4}
              required={!member}
              autoComplete="new-password"
              placeholder={member ? "Leave empty to keep" : ""}
            />
          </label>
        </div>

        <div className="grid grid-cols-2 items-end gap-[.8rem] max-[480px]:grid-cols-1">
          <label>
            Role
            <select name="role" defaultValue={member?.role ?? "admin"} disabled={self} className={select}>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABEL[r]}
                </option>
              ))}
            </select>
          </label>
          {member ? (
            <label className="!flex items-center gap-2 pb-[.7rem] !text-[.85rem] !text-ink [&_input]:!w-auto">
              <input type="checkbox" name="active" defaultChecked={member.active} disabled={self} /> Can log in
            </label>
          ) : null}
        </div>
        {self ? <p className="-mt-2 text-[.78rem] text-muted">You can&apos;t change your own role or block yourself.</p> : null}

        <p className="mt-1 text-[.75rem] font-semibold tracking-[.08em] text-muted uppercase">Profile</p>
        <ProfileFields value={member ?? undefined} />

        <div className="flex flex-wrap gap-2 pt-1">
          <button className={btn} type="submit" disabled={busy}>
            {busy ? "Saving…" : member ? "Save changes" : "Add member"}
          </button>
          {member && !self ? (
            <button type="button" className={danger} onClick={() => onRemove(member)}>
              Remove
            </button>
          ) : null}
        </div>
      </form>
    </Panel>
  );
}
