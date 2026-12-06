export interface ToastItem {
  id: number;
  text: string;
  isError?: boolean;
}

/** Little messages at the bottom of the screen ("Saved", errors). */
export function Toasts({ items }: { items: ToastItem[] }) {
  return (
    <div className="fixed bottom-4 left-1/2 z-40 grid max-[1023px]:bottom-[calc(76px+env(safe-area-inset-bottom))] [transform:translateX(-50%)] gap-2" role="status">
      {items.map((t) => (
        <div
          key={t.id}
          className={`animate-[in_.25s] rounded-[6px] border border-l-[3px] border-line bg-raised px-4 py-[.6rem] shadow-[0_6px_20px_#000a] ${t.isError ? "border-l-danger" : "border-l-success"}`}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}
