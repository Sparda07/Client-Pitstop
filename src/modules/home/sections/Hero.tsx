import { SITE } from "@/config/site";
import { tel } from "@/lib/format";
import { HeroBar } from "@/modules/contact/components/HeroBar";

const intro = "max-w-[44ch] text-[1.1rem] text-soft";

export function Hero({ services }: { services: string[] }) {
  return (
    <section
      id="home"
      className="flex min-h-[min(88vh,700px)] items-center px-[5vw] py-16 [background:linear-gradient(90deg,#000_0%,rgba(0,0,0,0)_100%),var(--hero-img)_center/cover_no-repeat] max-[900px]:[background:linear-gradient(0deg,#000_0%,rgba(0,0,0,.35)_100%),var(--hero-img)_70%_center/cover]"
    >
      <div className="flex max-w-[620px] flex-col gap-[1.4rem]">
        <h1 className="text-[clamp(2.8rem,7vw,5rem)]">
          Motorcycle
          <br />
          Service Point
        </h1>
        <p className={intro}>Repair, upgrade, accessories and detailing for your bike, all in one place.</p>
        <HeroBar services={services} />
        <p className={`${intro} flex flex-wrap gap-[1.2rem] [&_a]:no-underline [&_a:hover]:text-brand`}>
          <a href={tel(SITE.phone1)}>{SITE.phone1}</a>
          <a href={tel(SITE.phone2)}>{SITE.phone2}</a>
          {SITE.locationNote && <span className="font-bn font-normal">{SITE.locationNote}</span>}
        </p>
      </div>
    </section>
  );
}
