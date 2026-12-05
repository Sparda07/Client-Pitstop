"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { isActiveLink, NAV_LINKS, SLIDE } from "./links";

/**
 * Desktop menu. A soft pill follows the mouse from link to link, and a glowing
 * yellow line slides under the page being viewed.
 */
export function DesktopNav({ path }: { path: string }) {
  const [hovered, setHovered] = useState<string | null>(null);
  return (
    <ul className="m-0 flex list-none items-center gap-1 p-0 max-[900px]:hidden" onMouseLeave={() => setHovered(null)}>
      {NAV_LINKS.map(([href, label]) => {
        const isActive = isActiveLink(href, path);
        return (
          <li key={href} className="relative" onMouseEnter={() => setHovered(href)}>
            {hovered === href && (
              <motion.span layoutId="nav-hover" transition={SLIDE} className="absolute inset-0 rounded-[10px] bg-white/[.07]" aria-hidden="true" />
            )}
            <Link
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`relative z-10 block px-[.9rem] py-2 text-[.9rem] no-underline transition-colors duration-200 ${isActive ? "text-brand" : "text-ink hover:text-white"}`}
            >
              {label}
            </Link>
            {isActive && (
              <motion.span
                layoutId="nav-active"
                transition={SLIDE}
                aria-hidden="true"
                className="absolute inset-x-[.9rem] -bottom-px h-[2px] rounded-full bg-brand shadow-[0_0_12px_2px_rgba(253,190,10,.55)]"
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
