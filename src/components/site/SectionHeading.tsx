import type { ReactNode } from "react";

/** Big uppercase section title with the short yellow line under it. */
export function SectionHeading({ children, left = false }: { children: ReactNode; left?: boolean }) {
  return (
    <h2
      className={`text-[clamp(1.7rem,3.5vw,2.3rem)] tracking-[.04em] uppercase after:mt-[.8rem] after:block after:h-[2px] after:w-14 after:bg-brand after:content-[''] ${
        left ? "mb-[1.2rem] text-left after:ml-0" : "mb-[2.2rem] text-center after:mx-auto"
      }`}
    >
      {children}
    </h2>
  );
}
