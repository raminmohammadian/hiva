import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { Reveal } from "@/components/site/reveal";
import { ProductCard, type ProductCardData } from "@/components/site/product-card";
import type { HomeSectionWithSettings } from "@/lib/catalog";
import { formatMoney, toFaDigits } from "@/lib/utils";

export function SignatureSection({
  section,
  products,
}: {
  section: HomeSectionWithSettings;
  products: ProductCardData[];
}) {
  const limit = Number(section.settings.productLimit ?? 4);
  const [lead, ...rest] = products.slice(0, limit);

  return (
    <section className="section-space bg-surface">
      <div className="container-hiva">
        <Reveal className="flex flex-col gap-6 border-t border-line pt-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            {section.eyebrow ? <p className="text-[0.78rem] text-sage">{section.eyebrow}</p> : null}
            <h2 className="type-h2 mt-4">{section.title}</h2>
            {section.body ? (
              <p className="mt-4 max-w-xl text-sm leading-8 text-muted">{section.body}</p>
            ) : null}
          </div>
          {section.ctaLabel && section.ctaHref ? (
            <Link href={section.ctaHref} className="link-underline shrink-0 text-ink">
              {section.ctaLabel} <ArrowUpLeft className="size-3.5" />
            </Link>
          ) : null}
        </Reveal>

        {lead ? (
          <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-10">
            <Reveal className="lg:col-span-5">
              <Link href={`/product/${lead.slug}`} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden bg-ivory">
                  {lead.images[0] ? (
                    <Image
                      src={lead.images[0].url}
                      alt={lead.images[0].alt || lead.name}
                      fill
                      sizes="(min-width: 1024px) 40vw, 100vw"
                      className="object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.03]"
                    />
                  ) : null}
                </div>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[0.74rem] text-sage">قطعهٔ شاخص</p>
                    <h3 className="mt-2 text-[1.6rem] leading-snug">{lead.name}</h3>
                    <p className="mt-1 text-sm text-muted">{lead.subtitle}</p>
                  </div>
                  <p className="text-sm">{formatMoney(lead.priceToman, lead.currency ?? "IRT")}</p>
                </div>
              </Link>
            </Reveal>

            <div className="lg:col-span-6 lg:col-start-7">
              <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
                {rest.map((product, index) => (
                  <Reveal key={product.slug} delay={index * 80}>
                    <ProductCard product={product} index={index + 1} />
                  </Reveal>
                ))}
              </div>
              <Reveal delay={160} className="mt-8 border-t border-line pt-5">
                <p className="text-xs leading-7 text-muted">
                  هر قطعه در آتلیه هیوا برش می‌خورد و پرداخت می‌شود. سایزها {toFaDigits("S–XXL")} است و اصلاح
                  پیراهن‌های قیمت کامل رایگان است.
                </p>
              </Reveal>
            </div>
          </div>
        ) : (
          <p className="mt-10 text-sm text-muted">قطعات در حال آماده‌سازی هستند.</p>
        )}
      </div>
    </section>
  );
}
