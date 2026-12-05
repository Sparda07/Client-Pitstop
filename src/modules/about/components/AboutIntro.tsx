import Link from "next/link";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Section } from "@/components/site/Section";
import { btn } from "@/components/site/styles";

const para = "mb-4 text-soft";
const tick = "before:mr-[.7rem] before:text-brand before:content-['✓']";

export function AboutIntro() {
  return (
    <Section id="about">
      <div className="grid grid-cols-[1.1fr_1fr] items-center gap-16 max-[900px]:grid-cols-1">
        <div>
          <SectionHeading left>Who we are</SectionHeading>
          <p className={para}>
            PitStop 1216 is a motorcycle service point in Dhaka. We look after your bike from regular servicing to repairs and upgrades, and we stock
            accessories, riding gear and parts so you can find everything in one place.
          </p>
          <p className={para}>Our mechanics treat every bike with care, explain the work before they start, and keep the pricing clear.</p>
          <ul className="mt-[1.2rem] mb-[1.8rem] list-none p-0">
            <li className={tick}>Bike service &amp; repair</li>
            <li className={tick}>Modification &amp; upgrade</li>
            <li className={tick}>Accessories, wash &amp; detailing</li>
          </ul>
          <Link className={btn} href="/contact">
            Talk to us
          </Link>
        </div>
        <img className="aspect-[4/3] w-full border border-line object-cover" src="/images/about.jpg" alt="Motorcycle engine opened for service" />
      </div>
    </Section>
  );
}
