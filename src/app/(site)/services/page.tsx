import type { Metadata } from "next";
import { BookCta } from "@/modules/home/components/BookCta";
import { HowItWorks } from "@/modules/services/components/HowItWorks";
import { ServiceRows } from "@/modules/services/components/ServiceRows";
import { ServicesFaq } from "@/modules/services/components/ServicesFaq";
import { ServicesHero } from "@/modules/services/components/ServicesHero";

export const metadata: Metadata = {
  title: "Services",
  description: "Motorcycle servicing, repairs, upgrades, accessories, wash and detailing at PitStop 1216 in Mirpur, Dhaka.",
};

export default function ServicesPage() {
  return (
    <>
      <ServicesHero />
      <ServiceRows />
      <HowItWorks />
      <ServicesFaq />
      <BookCta />
    </>
  );
}
