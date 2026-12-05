import type { Metadata } from "next";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/site/Section";
import { Shop } from "@/modules/shop/components/Shop";

export const metadata: Metadata = {
  title: "Products",
  description: "Helmets, riding gear, parts, oils and accessories at PitStop 1216, Mirpur, Dhaka.",
};

export default function ProductsPage() {
  return (
    <>
      <PageHeader title="Products" image="/images/service-accessories.jpg" intro="Helmets, riding gear, parts and care products – genuine and in stock." />
      <Section id="shop" alt>
        <Shop />
      </Section>
    </>
  );
}
