import type { Metadata } from "next";
import { LocationMap } from "@/components/site/LocationMap";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/site/Section";
import { Reveal } from "@/components/site/motion/Reveal";
import { ContactDetails } from "@/modules/contact/components/ContactDetails";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Call, email or visit PitStop 1216 in Mirpur, Dhaka.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Contact us" image="/images/work-1.jpg" intro="Questions about a repair, a part or a bike? Send us a message." />
      <Section id="contact">
        <Reveal>
          <ContactDetails />
        </Reveal>
      </Section>
      <LocationMap />
    </>
  );
}
