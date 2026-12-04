import { ghost } from "@/components/admin/styles";

export function AdminHeader({ user, onLogout }: { user: string; onLogout: () => void }) {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-black/92 px-[5vw] py-[.7rem] [backdrop-filter:blur(8px)]">
      <img src="/logo.png" alt="PitStop 1216" className="h-[34px]" />
      <div className="flex items-center gap-4 text-[.85rem] text-muted">
        <span>{user}</span>
        <a href="/" target="_blank" className="text-ink hover:text-brand max-[700px]:hidden">
          View website
        </a>
        <button className={ghost} onClick={onLogout}>
          Log out
        </button>
      </div>
    </header>
  );
}
