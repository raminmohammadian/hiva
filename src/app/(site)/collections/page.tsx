import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { getBanners, getCollections } from "@/lib/catalog";
import { PageHeader } from "@/components/site/page-header";
import { Reveal } from "@/components/site/reveal";
import { toFaDigits } from "@/lib/utils";

export const metadata: Metadata = {
  title: "مجموعه‌ها",
  description: "ادیت‌ها، نه فصل‌ها — مجموعه‌های پیراهن و اورشرت هیوا.",
};

export default async function CollectionsPage() {
  const [collections, banners] = await Promise.all([getCollections(), getBanners("COLLECTIONS")]);
  const banner = banners[0];

  return (
    <>
      <PageHeader
        eyebrow={banner?.kicker ?? "مجموعه‌ها"}
        title={banner?.title ?? "ادیت‌ها، نه فصل‌ها."}
        description={banner?.subtitle ?? undefined}
        imageUrl={banner?.imageUrl}
        compact
      />

      <section className="container-hiva py-12 lg:py-20">
        <div className="grid gap-10 md:grid-cols-2">
          {collections.map((collection, index) => (
            <Reveal key={collection.id} delay={index * 80}>
              <Link href={`/collections/${collection.slug}`} className="group block">
                <div className={`relative overflow-hidden bg-surface ${index % 3 === 0 ? "aspect-[4/5]" : "aspect-[4/3]"}`}>
                  {collection.imageUrl ? (
                    <Image
                      src={collection.imageUrl}
                      alt={collection.name}
                      fill
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="object-cover transition-transform duration-[1100ms] group-hover:scale-[1.03]"
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent opacity-80" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
                    <div>
                      <p className="text-[0.76rem] text-ivory/75">{toFaDigits(collection._count.products)} قطعه</p>
                      <h2 className="mt-2 text-2xl text-ivory">{collection.name}</h2>
                    </div>
                    <span className="flex size-10 items-center justify-center border border-ivory/40 text-ivory transition-colors group-hover:bg-ivory group-hover:text-ink">
                      <ArrowUpLeft className="size-4" />
                    </span>
                  </div>
                </div>
                <p className="mt-4 max-w-md text-sm leading-8 text-muted">{collection.description}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
