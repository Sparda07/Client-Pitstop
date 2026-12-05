import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/site/Section";
import { listProducts } from "@/modules/products/repository";
import { ProductDetail } from "@/modules/shop/components/ProductDetail";
import { loadShopProducts } from "@/modules/shop/loadShopProducts";

type Props = { params: Promise<{ id: string }> };

async function findProduct(id: string) {
  const products = await loadShopProducts(listProducts);
  return products.find((p) => p.id != null && String(p.id) === id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await findProduct((await params).id);
  return p ? { title: p.name, description: p.desc || `${p.name} – ${p.category} at PitStop 1216, Mirpur, Dhaka.` } : { title: "Product not found" };
}

export default async function ProductPage({ params }: Props) {
  const p = await findProduct((await params).id);
  if (!p) notFound();
  return (
    <>
      <PageHeader title={p.name} crumbs={[["/products", "Products"]]} image={p.img || "/images/service-accessories.jpg"} />
      <Section id="product">
        <ProductDetail p={p} />
      </Section>
    </>
  );
}
