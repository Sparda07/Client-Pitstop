export const TABS = [
  ["overview", "Overview"],
  ["products", "Products"],
  ["orders", "Orders"],
  ["customers", "Customers"],
  ["suppliers", "Suppliers"],
  ["settings", "Settings"],
] as const;

export type TabKey = (typeof TABS)[number][0];

/** Tab bar. Orders shows a red badge with the number of pending orders. */
export function Tabs({ tab, pending, onChange }: { tab: TabKey; pending: number; onChange: (tab: TabKey) => void }) {
  return (
    <nav className="mb-[1.4rem] flex flex-nowrap gap-[.4rem] overflow-x-auto border-b border-[#2a2a2a]">
      {TABS.map(([key, label]) => (
        <button
          key={key}
          onClick={() => onChange(key)}
          className={`cursor-pointer border-0 border-b-2 bg-transparent px-[1.1rem] py-[.7rem] font-sans text-[.95rem] leading-[normal] font-medium whitespace-nowrap ${
            tab === key ? "border-brand text-brand" : "border-transparent text-[#9a9a9a]"
          }`}
        >
          {label}
          {key === "orders" && pending ? <span className="ml-[.3rem] rounded-[10px] bg-[#E8262B] px-[.45rem] text-[.75rem] text-white">{pending}</span> : null}
        </button>
      ))}
    </nav>
  );
}
