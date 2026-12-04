import { Lead, Section } from "@/components/site/Section";
import { SectionHeading } from "@/components/site/SectionHeading";
import { btn } from "@/components/site/styles";
import { SITE } from "@/config/site";
import { tel, wa } from "@/lib/format";
import { ContactForm } from "@/modules/contact/components/ContactForm";

const card = "flex flex-col border-l-2 border-brand bg-panel px-[1.2rem] py-4 [&_a]:no-underline [&_span]:no-underline";
const title = "text-[.85rem] text-brand";

export function Contact() {
  return (
    <Section id="contact">
      <SectionHeading>Contact us</SectionHeading>
      <Lead>Questions about a repair, a part or a bike? Send us a message.</Lead>
      <div className="grid grid-cols-[1fr_1.2fr] items-start gap-12 max-[900px]:grid-cols-1">
        <div className="grid gap-4">
          <div className={card}>
            <b className={title}>Call</b>
            <a href={tel(SITE.phone1)}>{SITE.phone1}</a>
            <a href={tel(SITE.phone2)}>{SITE.phone2}</a>
          </div>
          <div className={card}>
            <b className={title}>Email</b>
            <a href={"mailto:" + SITE.email}>{SITE.email}</a>
          </div>
          <div className={card}>
            <b className={title}>Visit</b>
            <span>{SITE.address}</span>
            {SITE.locationNote && <span className="font-bn font-normal">{SITE.locationNote}</span>}
            <span>{SITE.hours}</span>
          </div>
          <a className={`${btn} justify-self-start`} href={wa("Hello PitStop 1216, I have a question.")} target="_blank" rel="noopener noreferrer">
            Chat on WhatsApp
          </a>
        </div>
        <ContactForm />
      </div>
    </Section>
  );
}
