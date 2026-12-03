import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCollectionBySlug } from "@/lib/catalog";
import { getPublishedTheme } from "@/lib/settings";
import { ProductCard } from "@/components/site/product-card";
import { PageHeader } from "@/components/site/page-header";
import { Reveal } from "@/components/site/reveal";
import { toFaDigits } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return { title: "مجموعه" };
  return {
    title: collection.name,
    description: collection.description ?? undefined,
  };
}

export default async function CollectionPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [collection, theme] = await Promise.all([getCollectionBySlug(slug), getPublishedTheme()]);
  if (!collection) notFound();

  return (
    <>
      <PageHeader
        eyebrow="مجموعه"
        title={collection.name}
        description={collection.description ?? undefined}
        imageUrl={collection.imageUrl ?? undefined}
        compact
      />
      <section className="container-hiva py-12 lg:py-16">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <p className="text-sm text-muted">{toFaDigits(collection.products.length)} قطعه</p>
          <p className="text-[0.76rem] text-muted">تولید در شمارگان محدود</p>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {collection.products.map((product, index) => (
            <Reveal key={product.id} delay={Math.min(index, 5) * 60}>
              <ProductCard product={product} ratio={theme.layout.productImageRatio} priority={index < 3} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
