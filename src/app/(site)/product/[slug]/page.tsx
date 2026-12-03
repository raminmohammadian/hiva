import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { db } from "@/lib/db";
import { getProductBySlug } from "@/lib/catalog";
import { getPublishedTheme, getSiteSettings } from "@/lib/settings";
import { ProductGallery } from "@/components/site/product-gallery";
import { ProductPurchase } from "@/components/site/product-purchase";
import { ProductCard } from "@/components/site/product-card";
import { Reveal } from "@/components/site/reveal";
import { formatMoney, jsonParse } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "قطعه پیدا نشد" };
  return {
    title: product.seoTitle ?? product.name,
    description: product.seoDescription ?? product.description.slice(0, 155),
    openGraph: {
      title: product.name,
      description: product.subtitle ?? undefined,
      images: product.images[0] ? [product.images[0].url] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related, theme, settings] = await Promise.all([
    db.product.findMany({
      where: { status: "ACTIVE", id: { not: product.id }, categoryId: product.categoryId },
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 2 },
        category: { select: { name: true, slug: true } },
        variants: { where: { isActive: true } },
      },
      take: 3,
    }),
    getPublishedTheme(),
    getSiteSettings(),
  ]);

  const attributes = jsonParse<Record<string, string>>(product.attributes, {});

  return (
    <>
      <div className="container-hiva flex items-center gap-2 py-5 text-[0.78rem] text-muted">
        <Link href="/shop" className="hover:text-ink">
          فروشگاه
        </Link>
        <ChevronLeft className="size-3.5" />
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-ink">
          {product.category.name}
        </Link>
        <ChevronLeft className="size-3.5" />
        <span className="truncate text-ink">{product.name}</span>
      </div>

      <section className="container-hiva grid gap-10 pb-16 lg:grid-cols-2 lg:gap-16">
        <ProductGallery images={product.images} productName={product.name} />

        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-[0.78rem] text-sage">{product.collection?.name ?? product.category.name}</p>
          <h1 className="type-h2 mt-4">{product.name}</h1>
          {product.subtitle ? <p className="mt-2 text-sm text-muted">{product.subtitle}</p> : null}

          <ProductPurchase
            variants={product.variants}
            priceToman={product.priceToman}
            currency={product.currency}
            productName={product.name}
            wholesalePriceToman={product.wholesalePriceToman}
            moq={product.moq}
          />

          <div className="mt-9 divide-y divide-line border-y border-line">
            <details className="group py-4" open>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium">
                توضیحات
                <span className="text-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-8 text-muted">{product.description}</p>
            </details>
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium">
                پارچه و ساخت
                <span className="text-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              <dl className="mt-3 space-y-2 text-sm leading-7 text-muted">
                {product.material ? (
                  <div className="flex justify-between gap-6 border-b border-line/60 pb-2">
                    <dt className="text-[0.78rem] text-ink">پارچه</dt>
                    <dd className="text-left">{product.material}</dd>
                  </div>
                ) : null}
                {Object.entries(attributes)
                  .filter(([, value]) => Boolean(value))
                  .map(([key, value]) => (
                    <div key={key} className="flex justify-between gap-6 border-b border-line/60 pb-2">
                      <dt className="text-[0.78rem] text-ink">{key === "collar" ? "یقه" : key === "fit" ? "تن‌خور" : key === "gsm" ? "وزن پارچه" : key}</dt>
                      <dd className="text-left">{value}</dd>
                    </div>
                  ))}
                {product.care ? (
                  <div className="flex justify-between gap-6">
                    <dt className="text-[0.78rem] text-ink">نگهداری</dt>
                    <dd className="text-left">{product.care}</dd>
                  </div>
                ) : null}
              </dl>
            </details>
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium">
                ارسال و اصلاح لباس
                <span className="text-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="mt-3 space-y-2 text-sm leading-8 text-muted">
                <p>حداکثر تا ۲ روز کاری از آتلیه ارسال می‌شود. ارسال برای سفارش‌های بالای ۲٬۵۰۰٬۰۰۰ تومان رایگان است.</p>
                <p>
                  اصلاح پیراهن‌های قیمت کامل رایگان است. برای هماهنگی با{" "}
                  <a href={`mailto:${settings.contactEmail}`} className="text-ink underline underline-offset-4">
                    {settings.contactEmail}
                  </a>{" "}
                  در تماس باشید.
                </p>
              </div>
            </details>
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium">
                روایت قطعه
                <span className="text-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-8 text-muted">
                {product.story ?? product.origin ?? "برش و دوخت در آتلیهٔ هیوا."}
              </p>
            </details>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface">
        <div className="container-hiva section-space">
          <div className="flex items-end justify-between gap-6">
            <h2 className="type-h3">همراه با</h2>
            <Link href="/shop" className="link-underline text-ink">
              همهٔ قطعات
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item, index) => (
              <Reveal key={item.id} delay={index * 60}>
                <ProductCard product={item} ratio={theme.layout.productImageRatio} />
              </Reveal>
            ))}
          </div>
          {related.length === 0 ? <p className="mt-6 text-sm text-muted">قطعات بیشتری از این دسته در حال آماده‌سازی است.</p> : null}
        </div>
      </section>

      <p className="container-hiva py-6 text-[0.76rem] text-muted">
        {formatMoney(product.priceToman, product.currency)} · {product.origin ?? "ساخته‌شده در آتلیهٔ هیوا"}
      </p>
    </>
  );
}
