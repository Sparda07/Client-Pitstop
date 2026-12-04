// Shared class lists for the public site, so every button/chip looks the same.
// (Never combine two lists that set the same property: Tailwind can't tell which should win.)

/** Look of the yellow button, without size, hover or transition. */
export const btnBase = "inline-block cursor-pointer rounded-[2px] border-0 bg-brand font-sans font-medium text-black no-underline";

/** Standard yellow button (links and buttons). */
export const btn = `${btnBase} px-[1.6rem] py-[.65rem] text-[.95rem] [transition:all_.15s] hover:brightness-[1.12]`;

/** Small yellow "Book" / "Add to cart" button. */
export const addBtn = "rounded-[2px] bg-brand px-[.9rem] py-[.3rem] text-[.85rem] font-medium text-black no-underline hover:brightness-[1.12]";

/** Filter chip; aria-pressed turns it yellow. */
export const chip =
  "cursor-pointer rounded-[2px] border border-line bg-transparent px-4 py-[.3rem] font-sans text-[.85rem] font-medium text-ink aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-black";

/** A form's status line. */
export const formMsg = "min-h-[1.4em] text-brand [&_a]:underline";
