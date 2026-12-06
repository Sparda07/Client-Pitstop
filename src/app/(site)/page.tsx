import { LocationMap } from "@/components/site/LocationMap";
import { BookCta } from "@/modules/home/components/BookCta";
import { FeaturedBikes } from "@/modules/home/components/FeaturedBikes";
import { BestSellers, FeaturedProducts } from "@/modules/home/components/FeaturedProducts";
import { HomeHero } from "@/modules/home/components/HomeHero";
import { HomeMarquee } from "@/modules/home/components/HomeMarquee";
import { MarketingBanners } from "@/modules/home/components/MarketingBanners";
import { PartnersStrip } from "@/modules/home/components/PartnersStrip";
import { WhyStrip } from "@/modules/home/components/WhyStrip";
import { listBikes } from "@/modules/bikes/repository";
import { loadHomeProducts } from "@/modules/shop/home-products";
import { getShopProducts } from "@/modules/shop/loadShopProducts";
import { listPartners } from "@/modules/suppliers/repository";

/** Home: hero, offers, featured products, best sellers, used bikes, partners, why choose us and the map. */
export default async function HomePage() {
  // One after another on purpose: see src/db/pool.ts.
  const products = await getShopProducts();
  const { featured, bestSellers } = await loadHomeProducts(products);
  const bikes = await listBikes().catch(() => []);
  const partners = await listPartners().catch(() => []);
  return (
    <>
      <HomeHero />
      <HomeMarquee />
      <MarketingBanners />
      <FeaturedProducts products={featured} />
      <BestSellers products={bestSellers} />
      <FeaturedBikes bikes={bikes} />
      <PartnersStrip partners={partners} />
      <WhyStrip />
      <BookCta />
      <LocationMap />
    </>
  );
}
