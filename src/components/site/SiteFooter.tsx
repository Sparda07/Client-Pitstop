"use client";

import { usePathname } from "next/navigation";
import { BigFooter } from "./BigFooter";
import { Footer } from "./Footer";

/** The Contact page ends with the large footer; every other page keeps the regular one. */
export function SiteFooter() {
  return usePathname() === "/contact" ? <BigFooter /> : <Footer />;
}
