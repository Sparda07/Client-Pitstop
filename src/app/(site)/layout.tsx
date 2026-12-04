import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/styles/globals.css";
import { hind, inter } from "@/components/site/fonts";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: `${SITE.name} – ${SITE.tagline}`,
  description: "Motorcycle service, repair, upgrades, accessories and detailing in Mirpur, Dhaka.",
  icons: { icon: "/images/favicon.png", apple: "/images/favicon.png" },
  openGraph: { title: SITE.name, description: SITE.tagline, images: ["/images/hero.jpg"], type: "website" },
};

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${hind.variable} scroll-smooth scroll-pt-20 motion-reduce:scroll-auto`}>
      <body className="site bg-page font-sans text-[1rem] leading-[1.7] font-light text-ink">{children}</body>
    </html>
  );
}
