import Link from "next/link";

const SIZES = {
  sm: "px-[1.1rem] py-[.55rem] text-[.85rem]",
  md: "px-5 py-[.75rem] text-[.95rem]",
  lg: "px-7 py-[.95rem] text-[1rem]",
} as const;

/**
 * Yellow "Book service" button: lifts, glows and a light sweep runs across it on hover.
 * Use `size` for the size; `className` only for layout (width, hidden…), never padding or text size.
 */
export function BookButton({
  className = "",
  onClick,
  size = "sm",
  label = "Book service",
  href = "/book",
}: {
  className?: string;
  onClick?: () => void;
  size?: keyof typeof SIZES;
  label?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`group/book relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-[10px] bg-brand font-sans font-medium text-black no-underline shadow-[0_0_0_0_rgba(253,190,10,0)] transition-[transform,box-shadow] duration-300 hover:-translate-y-px hover:shadow-[0_10px_28px_-8px_rgba(253,190,10,.75)] active:translate-y-0 active:scale-[.98] ${SIZES[size]} ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[150%] skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/70 to-transparent transition-transform duration-700 ease-out group-hover/book:translate-x-[260%] motion-reduce:hidden"
      />
      <span className="relative">{label}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="relative h-4 w-4 fill-none stroke-current stroke-2 transition-transform duration-300 [stroke-linecap:round] [stroke-linejoin:round] group-hover/book:translate-x-1"
      >
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </Link>
  );
}
