import { Footer } from "@/components/site/Footer";
import { SiteHeader } from "@/components/site/header/SiteHeader";
import { TopBar } from "@/components/site/TopBar";
import { CartProvider } from "@/modules/cart/CartContext";
import { CartDrawer } from "@/modules/cart/CartDrawer";
import { loadHomeData } from "@/modules/home/loadHomeData";
import { About } from "@/modules/home/sections/About";
import { Book } from "@/modules/home/sections/Book";
import { Contact } from "@/modules/home/sections/Contact";
import { Gallery } from "@/modules/home/sections/Gallery";
import { Hero } from "@/modules/home/sections/Hero";
import { Services } from "@/modules/home/sections/Services";
import { ShopSection } from "@/modules/home/sections/ShopSection";
import { Why } from "@/modules/home/sections/Why";
import { listProducts } from "@/modules/products/repository";

export const dynamic = "force-dynamic"; // stock and prices are always live from the database

export default async function HomePage() {
  const { products, bookable } = await loadHomeData(listProducts);
  return (
    <CartProvider initialProducts={products}>
      <TopBar />
      <SiteHeader />
      <main>
        <Hero services={bookable} />
        <Services />
        <ShopSection />
        <Why />
        <About />
        <Gallery />
        <Book services={bookable} />
        <Contact />
      </main>
      <Footer />
      <CartDrawer />
    </CartProvider>
  );
}
