import type { Metadata } from "next";
import { LocationMap } from "@/components/site/LocationMap";
import { PageHeader } from "@/components/site/PageHeader";
import { AboutIntro } from "@/modules/about/components/AboutIntro";
import { OurWork } from "@/modules/about/components/OurWork";
import { WhyChooseUs } from "@/modules/about/components/WhyChooseUs";

export const metadata: Metadata = {
  title: "About us",
  description: "PitStop 1216 is a motorcycle service point in Mirpur, Dhaka: careful mechanics, genuine parts and clear prices.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader title="About us" image="/images/about.jpg" intro="A motorcycle service point in Dhaka, run by riders for riders." />
      <AboutIntro />
      <WhyChooseUs />
      <OurWork />
      <LocationMap />
    </>
  );
}
