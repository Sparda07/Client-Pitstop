import { Reveal } from "@/components/site/motion/Reveal";
import { BikeCard } from "@/modules/bikes/components/BikeCard";
import type { UsedBike } from "@/modules/bikes/types";
import { homeSection, SectionTitle } from "./SectionTitle";

/** Featured second-hand bikes on the home page (up to three). Hidden when none are featured. */
export function FeaturedBikes({ bikes }: { bikes: UsedBike[] }) {
  const list = bikes.filter((b) => b.featured && b.status === "available").slice(0, 3);
  if (!list.length) return null;
  return (
    <section className={homeSection} aria-label="Featured used bikes">
      <SectionTitle eyebrow="Pre-owned" title="Used bikes for sale" link={["/bikes", "See all bikes"]} />
      <div className="grid grid-cols-3 gap-5 max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
        {list.map((b, i) => (
          <Reveal key={b.id} delay={i * 0.08} className="h-full">
            <BikeCard bike={b} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
