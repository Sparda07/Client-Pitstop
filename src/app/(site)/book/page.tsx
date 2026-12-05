import type { Metadata } from "next";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/site/Section";
import { Reveal } from "@/components/site/motion/Reveal";
import { SERVICES } from "@/config/site";
import { taka } from "@/lib/format";
import { BookForm } from "@/modules/contact/components/BookForm";
import { bookableServices } from "@/modules/services/bookable";

export const metadata: Metadata = {
  title: "Book a service",
  description: "Book a motorcycle service, repair, upgrade or wash at PitStop 1216, Mirpur, Dhaka.",
};

type Props = { searchParams: Promise<{ service?: string }> };

export default async function BookPage({ searchParams }: Props) {
  const { service = "" } = await searchParams;
  const services = SERVICES.filter((s) => !s.link);
  return (
    <>
      <PageHeader title="Book a service" image="/images/service-repair.jpg" intro="Send your details and we will confirm on WhatsApp." />
      <Section id="book" alt>
        <div className="grid grid-cols-[1fr_1.3fr] items-start gap-10 max-[900px]:grid-cols-1">
          <Reveal>
            <h2 className="mb-4 text-[1.3rem] font-normal">What we can do</h2>
            <ul className="m-0 grid list-none gap-3 p-0">
              {services.map((s) => (
                <li key={s.name} className="flex items-start justify-between gap-4 rounded-[12px] border border-line bg-page px-4 py-3">
                  <div>
                    <b className="block">{s.name}</b>
                    <span className="text-[.85rem] text-muted">{s.note}</span>
                  </div>
                  <span className="shrink-0 font-medium whitespace-nowrap text-brand">
                    {typeof s.price === "number" ? "from " : ""}
                    {taka(s.price)}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="rounded-[16px] border border-line bg-panel p-6 max-[560px]:p-4">
            <BookForm services={bookableServices()} defaultService={service} />
          </Reveal>
        </div>
      </Section>
    </>
  );
}
