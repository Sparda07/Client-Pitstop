import { SectionHeading } from "@/components/site/SectionHeading";
import { Section } from "@/components/site/Section";
import { TrustIcon } from "@/components/site/TrustIcon";
import { TRUST } from "@/config/site";

export function WhyChooseUs() {
  return (
    <Section id="why" alt>
      <SectionHeading>Why choose us</SectionHeading>
      <div className="grid grid-cols-4 gap-[1.1rem] max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
        {TRUST.map((s) => (
          <div key={s.t} className="border border-t-2 border-line border-t-brand bg-raised p-6 [transition:border-color_.2s] hover:border-brand">
            <TrustIcon name={s.icon} />
            <b className="mb-[.3rem] block">{s.t}</b>
            <span className="text-[.9rem] text-muted">{s.d}</span>
          </div>
        ))}
      </div>
    </Section>
  );
}
