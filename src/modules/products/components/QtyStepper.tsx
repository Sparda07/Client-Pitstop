/** − [number] + control. `compact` is the small one on product cards. */
export function QtyStepper({ value, onChange, compact = false }: { value: number | string; onChange: (v: number | string) => void; compact?: boolean }) {
  const button = `cursor-pointer rounded-[6px] border border-line bg-raised text-[1.1rem] hover:bg-brand hover:text-black ${compact ? "w-8 p-[.2rem]" : "w-[2.2rem]"}`;
  const n = Number(value) || 0;
  return (
    <div className="flex gap-[.4rem]">
      <button type="button" aria-label="Decrease" className={button} onClick={() => onChange(Math.max(0, n - 1))}>
        −
      </button>
      <input
        type="number"
        min="0"
        value={value}
        aria-label="Quantity"
        onChange={(e) => onChange(e.target.value)}
        className={`min-w-[3rem] text-center ${compact ? "w-[3.4rem] p-[.35rem]" : ""}`}
      />
      <button type="button" aria-label="Increase" className={button} onClick={() => onChange(n + 1)}>
        +
      </button>
    </div>
  );
}
