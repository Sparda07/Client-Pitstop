import type { ReactNode } from "react";

/** Page section with the standard padding. `alt` = the darker grey background. */
export function Section({ id, alt = false, children }: { id: string; alt?: boolean; children: ReactNode }) {
  return (
    <section id={id} className={`px-[max(5vw,calc((100vw_-_1100px)/2))] py-20 ${alt ? "bg-panel" : ""}`}>
      {children}
    </section>
  );
}

/** Grey intro line under a section heading. */
export function Lead({ children }: { children: ReactNode }) {
  return <p className="mx-auto -mt-4 mb-8 max-w-[56ch] text-center text-muted">{children}</p>;
}
