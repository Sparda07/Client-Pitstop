import { SectionHeading } from "@/components/site/SectionHeading";
import { Section } from "@/components/site/Section";
import { Shop } from "@/modules/shop/components/Shop";

export function ShopSection() {
  return (
    <Section id="shop" alt>
      <SectionHeading>Featured products</SectionHeading>
      <Shop />
    </Section>
  );
}
