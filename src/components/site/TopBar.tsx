import { SITE } from "@/config/site";
import { tel } from "@/lib/format";

/** Thin strip above the header with opening hours and phone. */
export function TopBar() {
  return (
    <div className="flex justify-between gap-4 border-b border-line bg-[#0a0a0a] px-[5vw] py-[.4rem] text-[.8rem] text-muted max-[560px]:flex-col max-[560px]:gap-0">
      <span>{SITE.hours}</span>
      <a href={tel(SITE.phone1)}>{SITE.phone1}</a>
    </div>
  );
}
