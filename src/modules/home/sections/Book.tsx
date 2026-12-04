import { Lead, Section } from "@/components/site/Section";
import { SectionHeading } from "@/components/site/SectionHeading";
import { BookForm } from "@/modules/contact/components/BookForm";

export function Book({ services }: { services: string[] }) {
  return (
    <Section id="book" alt>
      <SectionHeading>Book a service</SectionHeading>
      <Lead>Send your details and we will confirm on WhatsApp.</Lead>
      <BookForm services={services} />
    </Section>
  );
}
