import Link from "next/link";
import { Reveal } from "@/components/site/reveal";
import { ProductCard, type ProductCardData } from "@/components/site/product-card";
import type { HomeSectionWithSettings } from "@/lib/catalog";

export function ShopEntrySection({
  section,
  products,
  ratio,
}: {
  section: HomeSectionWithSettings;
  products: ProductCardData[];
  ratio: "portrait" | "square" | "tall";
}) {
  const limit = Number(section.settings.productLimit ?? 3);

  return (
    <section className="section-space">
      <div className="container-hiva">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            {section.eyebrow ? <p className="text-[0.78rem] text-sage">{section.eyebrow}</p> : null}
            <h2 className="type-h2 mt-4">{section.title}</h2>
            {section.body ? <p className="mt-4 max-w-xl text-sm leading-8 text-muted">{section.body}</p> : null}
          </div>
          {section.ctaLabel && section.ctaHref ? (
            <Link href={section.ctaHref} className="btn btn-outline shrink-0">
              {section.ctaLabel}
            </Link>
          ) : null}
        </Reveal>

        <div className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {products.slice(0, limit).map((product, index) => (
            <Reveal key={product.slug} delay={index * 70}>
              <ProductCard product={product} ratio={ratio} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
