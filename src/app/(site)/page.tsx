import { BookCta } from "@/modules/home/components/BookCta";
import { HomeHero } from "@/modules/home/components/HomeHero";
import { HomeMarquee } from "@/modules/home/components/HomeMarquee";
import { MarketingBanners } from "@/modules/home/components/MarketingBanners";
import { WhyStrip } from "@/modules/home/components/WhyStrip";

/** Home: hero, marketing banners and a short "Why choose us". Everything else has its own page. */
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeMarquee />
      <MarketingBanners />
      <WhyStrip />
      <BookCta />
    </>
  );
}
