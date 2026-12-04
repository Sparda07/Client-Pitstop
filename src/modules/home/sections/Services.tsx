import { Pic } from "@/components/site/Pic";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Section } from "@/components/site/Section";
import { addBtn } from "@/components/site/styles";
import { SERVICES } from "@/config/site";
import { taka } from "@/lib/format";

export function Services() {
  return (
    <Section id="services">
      <SectionHeading>Our services</SectionHeading>
      <div className="grid grid-cols-4 gap-[1.1rem] max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
        {SERVICES.map((s) => (
          <article key={s.name} className="flex flex-col gap-2 border border-line bg-raised p-4 [transition:border-color_.2s] hover:border-brand">
            <Pic src={s.img} alt={s.name} className="aspect-[3/2] w-full object-cover" />
            <h3 className="text-[1.1rem] font-normal">{s.name}</h3>
            <p className="text-[.9rem] text-muted">{s.note}</p>
            <div className="mt-auto flex items-center justify-between pt-[.8rem]">
              <span className="font-medium text-brand">
                {typeof s.price === "number" ? "from " : ""}
                {taka(s.price)}
              </span>
              <a className={addBtn} href={s.link || "#book"}>
                {s.link ? "View" : "Book"}
              </a>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
