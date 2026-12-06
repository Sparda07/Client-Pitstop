"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/config/site";
import { openStatus } from "@/lib/opening";

/** Live "Open now · closes 10 PM" / "Closed · opens …" pill. Shown after load (it depends on the current time). */
export function OpenBadge() {
  const [s, setS] = useState<ReturnType<typeof openStatus> | null>(null);
  useEffect(() => {
    const update = () => setS(openStatus(Date.now(), SITE));
    update();
    const t = setInterval(update, 60000);
    return () => clearInterval(t);
  }, []);
  if (!s) return <span className="h-[30px]" aria-hidden="true" />;
  return (
    <span
      className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-[.82rem] font-medium ${
        s.open ? "border-success/30 bg-success/10 text-success" : "border-white/12 bg-white/[.04] text-soft"
      }`}
    >
      <span className="relative grid h-2 w-2">
        {s.open ? <span className="absolute inset-0 animate-ping rounded-full bg-success/70" /> : null}
        <span className={`relative h-2 w-2 rounded-full ${s.open ? "bg-success" : "bg-muted"}`} />
      </span>
      {s.text}
    </span>
  );
}
