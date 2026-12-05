import type { Metadata } from "next";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/site/Section";
import { Reveal } from "@/components/site/motion/Reveal";
import { ServicesGrid } from "@/modules/services/components/ServicesGrid";

export const metadata: Metadata = {
  title: "Services",
  description: "Motorcycle servicing, repairs, upgrades, accessories, wash and detailing at PitStop 1216 in Mirpur, Dhaka.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHeader title="Our services" image="/images/service-repair.jpg" intro="From regular servicing to repairs, upgrades and detailing – everything your bike needs, in one place." />
      <Section id="services">
        <Reveal>
          <ServicesGrid />
        </Reveal>
      </Section>
    </>
  );
}
