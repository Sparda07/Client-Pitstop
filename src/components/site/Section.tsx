import type { ReactNode } from "react";

/** Page section with the standard padding. `alt` = the darker grey background. */
export function Section({ id, alt = false, children }: { id: string; alt?: boolean; children: ReactNode }) {
  return (
    <section id={id} className={`px-[max(5vw,calc((100vw_-_1100px)/2))] py-20 ${alt ? "bg-panel" : ""}`}>
      {children}
    </section>
  );
}
