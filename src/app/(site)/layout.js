import "./globals.css";
import { SITE } from "@/lib/site";

export const metadata = {
  title: `${SITE.name} – ${SITE.tagline}`,
  description: "Motorcycle service, repair, upgrades, accessories and detailing in Mirpur, Dhaka.",
  icons: { icon: "/images/favicon.png", apple: "/images/favicon.png" },
  openGraph: { title: SITE.name, description: SITE.tagline, images: ["/images/hero.jpg"], type: "website" },
};

export default function RootLayout({ children }) {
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
