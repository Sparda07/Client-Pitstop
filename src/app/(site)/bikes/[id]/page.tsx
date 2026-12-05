import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/site/Section";
import { km, taka } from "@/lib/format";
import { BikeDetail } from "@/modules/bikes/components/BikeDetail";
import { getPublicBike } from "@/modules/bikes/repository";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const bike = await getPublicBike(Number((await params).id)).catch(() => null);
  if (!bike) return { title: "Bike not found" };
  return {
    title: `${bike.title} – used bike`,
    description: `${bike.title}${bike.year ? ` (${bike.year})` : ""}, ODO ${km(bike.odo)}, ${taka(bike.price)}. Second-hand bike at PitStop 1216.`,
    openGraph: bike.images[0] ? { images: [bike.images[0]] } : undefined,
  };
}

export default async function BikePage({ params }: Props) {
  const bike = await getPublicBike(Number((await params).id)).catch(() => null);
  if (!bike) notFound();
  return (
    <>
      <PageHeader title={bike.title} crumbs={[["/bikes", "Used bikes"]]} image={bike.images[0] || "/images/work-2.jpg"} />
      <Section id="bike">
        <BikeDetail bike={bike} />
      </Section>
    </>
  );
}
