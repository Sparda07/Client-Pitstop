import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: `${SITE.name} – ${SITE.tagline}`,
  description: "Motorcycle service, repair, upgrades, accessories and detailing in Mirpur, Dhaka.",
  icons: { icon: "/images/favicon.png", apple: "/images/favicon.png" },
  openGraph: { title: SITE.name, description: SITE.tagline, images: ["/images/hero.jpg"], type: "website" },
};

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Hind+Siliguri:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
