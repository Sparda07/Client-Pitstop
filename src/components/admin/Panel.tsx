"use client";

import { useEffect, type ReactNode } from "react";
import { ghost } from "./styles";

/** Dark overlay behind drawers and panels. */
export function Scrim({ onClick }: { onClick: () => void }) {
  return <div className="fixed inset-0 z-20 animate-[fade_.2s] bg-black/60" onClick={onClick} />;
}

/** Side panel used by Customers and Suppliers. Closes on Escape. */
export function Panel({ title, onClose, children, wide = false }: { title: ReactNode; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <>
      <Scrim onClick={onClose} />
      <aside
        className={`fixed top-0 right-0 bottom-0 z-40 flex animate-[slidein_.2s] flex-col border-l border-line bg-panel ${wide ? "w-[min(100%,620px)]" : "w-[min(100%,520px)]"}`}
      >
        <header className="flex items-center justify-between border-b border-line px-[1.2rem] py-4">
          <h2 className="text-[1.1rem] font-semibold">{title}</h2>
          <button type="button" className={ghost} aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </header>
        <div className="grid content-start gap-[.9rem] overflow-y-auto p-[1.2rem]">{children}</div>
      </aside>
    </>
  );
}
