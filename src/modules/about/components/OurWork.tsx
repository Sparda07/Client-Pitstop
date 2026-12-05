import { Pic } from "@/components/site/Pic";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Section } from "@/components/site/Section";
import { GALLERY } from "@/config/site";

export function OurWork() {
  return (
    <Section id="gallery">
      <SectionHeading>Our work</SectionHeading>
      <div className="grid grid-cols-4 gap-[1.1rem] max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
        {GALLERY.map((g) => (
          <figure key={g.text} className="relative aspect-square overflow-hidden">
            <Pic src={g.img} alt={g.text} className="h-full w-full object-cover" />
            <figcaption className="absolute bottom-0 left-0 bg-brand px-[.8rem] py-[.2rem] text-[.8rem] font-medium text-black">{g.text}</figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
