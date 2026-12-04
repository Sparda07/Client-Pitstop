// Shared class lists for the admin, so every button, chip and table looks the same.
// (Never combine two lists that set the same property: Tailwind can't tell which should win.)

/** Yellow main button, without padding. */
export const btnBase =
  "cursor-pointer rounded-[6px] border-0 bg-brand font-semibold text-black [transition:transform_.1s,filter_.15s] hover:brightness-110 active:[transform:scale(.97)]";
/** Yellow main button. */
export const btn = `${btnBase} px-[1.3rem] py-[.65rem]`;

/** Outlined small button, without padding/size. */
export const ghostBase = "cursor-pointer rounded-[6px] border border-line bg-transparent hover:border-brand hover:text-brand";
/** Outlined small button. */
export const ghost = `${ghostBase} px-[.8rem] py-[.35rem]`;

/** Red outlined button (delete). */
export const danger = "cursor-pointer rounded-[6px] border border-danger bg-transparent px-[1.1rem] py-[.65rem] text-danger hover:bg-danger hover:text-white";

/** Filter chip on the Products tab. */
export const chip =
  "cursor-pointer rounded-[99px] border border-line bg-transparent px-[.9rem] py-[.3rem] text-[.82rem] text-ink aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:font-semibold aria-pressed:text-black";

/** Filter chip in the toolbars of the other tabs. */
export const barChip =
  "cursor-pointer rounded-[20px] border border-[#2a2a2a] bg-transparent px-[.9rem] py-[.3rem] text-[.85rem] text-[#f4f4f4] aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-black [&_small]:opacity-70";

/** Toolbar above a list (search + chips + buttons). */
export const toolbar = "mb-[1.2rem] flex flex-wrap items-center gap-[.8rem]";
/** Search box in a toolbar. */
export const toolbarSearch = "min-w-[220px] rounded-[4px] border-[#2a2a2a] bg-[#1e1e1e] px-[.9rem] py-[.6rem] text-[#f4f4f4]";

/** Dropdown inside forms. */
export const select = "w-full rounded-[6px] border border-line bg-raised px-[.7rem] py-[.6rem] [font:inherit] text-ink";

/** "Loading…" / "Nothing here" message. */
export const empty = "col-span-full py-12 text-center text-muted";
/** Small grey helper text. */
export const hint = "mt-[.3rem] mb-4 text-[.8rem] text-muted";
/** Small uppercase section title. */
export const sectionTitle = "mt-[1.6rem] mb-[.6rem] text-[.8rem] font-semibold tracking-[.08em] text-muted uppercase";

/** Light grey text block (contact lines, totals). */
export const info = "grid gap-[.25rem] text-[.9rem] text-soft [&_a]:text-brand [&_p]:m-0";
/** Small card in a side panel (an order, a purchase). */
export const miniCard = "grid gap-[.3rem] rounded-[8px] border border-line bg-raised px-[.9rem] py-[.7rem] text-[.88rem] [&_p]:m-0 [&_p]:text-soft";
export const btnRow = "flex flex-wrap gap-[.6rem]";
export const between = "flex items-center justify-between gap-[.6rem]";
export const twoCols = "grid grid-cols-2 gap-[.8rem]";
/** Checkbox with its text on one line. */
export const checkRow = "flex items-center gap-[.5rem] text-[.85rem] text-ink [&_input]:w-auto";

/** Profit/loss colours. */
export const pos = "text-success";
export const neg = "text-danger";
