import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/styles/globals.css";
import { inter } from "@/components/site/fonts";

export const metadata: Metadata = {
  title: "Stock manager – PitStop 1216",
  robots: { index: false, follow: false },
  icons: { icon: "/images/favicon.png" },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="admin min-h-screen bg-page font-sans text-[.95rem] leading-[1.5] font-normal text-ink">{children}</body>
    </html>
  );
}
