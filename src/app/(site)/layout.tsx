import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/styles/globals.css";
import { Footer } from "@/components/site/Footer";
import { hind, inter } from "@/components/site/fonts";
import { LocationMap } from "@/components/site/LocationMap";
import { SiteHeader } from "@/components/site/header/SiteHeader";
import { TopBar } from "@/components/site/TopBar";
import { SITE } from "@/config/site";
import { CartProvider } from "@/modules/cart/CartContext";
import { CartDrawer } from "@/modules/cart/CartDrawer";
import { getShopProducts } from "@/modules/shop/loadShopProducts";

export const dynamic = "force-dynamic"; // stock and prices are always live from the database

export const metadata: Metadata = {
  title: { default: `${SITE.name} – ${SITE.tagline}`, template: `%s – ${SITE.name}` },
  description: "Motorcycle service, repair, upgrades, accessories and detailing in Mirpur, Dhaka.",
  icons: { icon: "/images/favicon.png", apple: "/images/favicon.png" },
  openGraph: { title: SITE.name, description: SITE.tagline, images: ["/images/hero.jpg"], type: "website" },
};

/** Shared frame of every public page: top bar, header, footer and the cart. */
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const products = await getShopProducts();
  return (
    <html lang="en" className={`${inter.variable} ${hind.variable} scroll-smooth scroll-pt-20 motion-reduce:scroll-auto`}>
      <body className="site bg-page font-sans text-[1rem] leading-[1.7] font-light text-ink">
        <CartProvider initialProducts={products}>
          <TopBar />
          <SiteHeader />
          <main>{children}</main>
          <LocationMap />
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
