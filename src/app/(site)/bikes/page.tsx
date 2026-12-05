import type { Metadata } from "next";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/site/Section";
import { BikesBrowser } from "@/modules/bikes/components/BikesBrowser";
import { listBikes } from "@/modules/bikes/repository";

export const metadata: Metadata = {
  title: "Used bikes",
  description: "Checked second-hand motorcycles for sale at PitStop 1216, Mirpur, Dhaka – photos, specs, price and ODO.",
};

export default async function BikesPage() {
  const bikes = await listBikes().catch(() => []);
  return (
    <>
      <PageHeader title="Used bikes" image="/images/work-2.jpg" intro="Second-hand motorcycles, checked by our mechanics. See the photos, specs, price and ODO, then contact the seller directly." />
      <Section id="bikes" alt>
        <BikesBrowser bikes={bikes} />
      </Section>
    </>
  );
}
