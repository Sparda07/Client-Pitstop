import { Icon } from "@/components/admin/icons";

/** Top row of the admin: logo, "View website", the logged-in user and Log out. */
export function AdminHeader({ user, onLogout }: { user: string; onLogout: () => void }) {
  return (
    <div className="flex items-center justify-between px-[5vw] py-[.7rem]">
      <div className="flex items-center gap-3">
        <img src="/logo.png" alt="PitStop 1216" className="h-[34px]" />
        <span className="rounded-full border border-brand/25 bg-brand/10 px-2.5 py-[.15rem] text-[.7rem] font-semibold tracking-[.08em] text-brand uppercase max-[480px]:hidden">
          Stock manager
        </span>
      </div>
      <div className="flex items-center gap-2 text-[.85rem]">
        <a
          href="/"
          target="_blank"
          className="flex items-center gap-1.5 rounded-[8px] px-3 py-[.4rem] text-ink no-underline transition-colors hover:bg-white/[.06] hover:text-brand max-[700px]:hidden"
        >
          <Icon name="external" />
          View website
        </a>
        <span className="flex items-center gap-2 rounded-full border border-line bg-panel py-1 pr-3 pl-1 text-ink">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-brand text-[.75rem] font-bold text-black uppercase">{user.slice(0, 1)}</span>
          <span className="max-w-[10ch] truncate">{user}</span>
        </span>
        <button
          onClick={onLogout}
          aria-label="Log out"
          className="flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-line bg-transparent px-3 py-[.4rem] transition-colors hover:border-danger hover:bg-danger/10 hover:text-danger"
        >
          <Icon name="logout" />
          <span className="max-[480px]:hidden">Log out</span>
        </button>
      </div>
    </div>
  );
}
