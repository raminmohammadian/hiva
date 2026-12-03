import type { Metadata } from "next";
import Link from "next/link";
import { getBanners, getShopFacets, getShopProducts } from "@/lib/catalog";
import { getPublishedTheme } from "@/lib/settings";
import { ProductCard } from "@/components/site/product-card";
import { PageHeader } from "@/components/site/page-header";
import { ShopFilters, ShopSort } from "@/components/site/shop-filters";
import { Reveal } from "@/components/site/reveal";
import { toFaDigits } from "@/lib/utils";

export const metadata: Metadata = {
  title: "فروشگاه",
  description: "پیراهن و اورشرت‌های هیوا در شمارگان محدود؛ برش و دوخت در آتلیهٔ خودمان.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const single = (key: string) => {
    const value = params[key];
    return typeof value === "string" && value.length > 0 ? value : undefined;
  };

  const filters = {
    q: single("q"),
    category: single("category"),
    collection: single("collection"),
    size: single("size"),
    color: single("color"),
    sort: single("sort"),
    availability: single("availability"),
  };

  const [products, facets, banners, theme] = await Promise.all([
    getShopProducts(filters),
    getShopFacets(),
    getBanners("SHOP"),
    getPublishedTheme(),
  ]);
  const banner = banners[0];

  const activeChips = [
    filters.category
      ? { label: facets.categories.find((c) => c.slug === filters.category)?.name ?? filters.category, key: "category" }
      : null,
    filters.collection
      ? { label: facets.collections.find((c) => c.slug === filters.collection)?.name ?? filters.collection, key: "collection" }
      : null,
    filters.size ? { label: `سایز ${filters.size}`, key: "size" } : null,
    filters.color ? { label: filters.color, key: "color" } : null,
    filters.q ? { label: `«${filters.q}»`, key: "q" } : null,
  ].filter(Boolean) as { label: string; key: string }[];

  return (
    <>
      <PageHeader
        eyebrow={banner?.kicker ?? "مجموعه"}
        title={banner?.title ?? "فروشگاه"}
        description={banner?.subtitle ?? "پیراهن‌های تولید محدود، ساخته‌شده زیر یک سقف."}
        imageUrl={banner?.imageUrl}
        compact
      />

      <section className="container-hiva py-10 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[15rem_1fr] lg:gap-14">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <details className="group border-b border-line pb-4 lg:hidden" open>
              <summary className="flex cursor-pointer list-none items-center justify-between py-2 text-sm font-medium">
                فیلترها
                <span className="text-xs text-muted group-open:hidden">باز کردن</span>
                <span className="hidden text-xs text-muted group-open:inline">بستن</span>
              </summary>
              <div className="pt-6">
                <ShopFilters facets={facets} current={filters} total={products.length} />
              </div>
            </details>
            <div className="hidden lg:block">
              <ShopFilters facets={facets} current={filters} total={products.length} />
            </div>
          </aside>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
              <p className="text-sm text-muted">
                {toFaDigits(products.length)} {products.length === 1 ? "قطعه" : "قطعه"}
                {filters.q ? ` برای «${filters.q}»` : ""}
              </p>
              <ShopSort value={filters.sort} current={filters} />
            </div>

            {activeChips.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {activeChips.map((chip) => (
                  <span key={chip.key} className="border border-line px-2.5 py-1 text-[0.76rem] text-muted">
                    {chip.label}
                  </span>
                ))}
              </div>
            ) : null}

            {products.length === 0 ? (
              <div className="py-24 text-center">
                <p className="text-2xl leading-relaxed">هنوز چیزی پیدا نشد.</p>
                <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-muted">
                  سایز یا رنگ دیگری را امتحان کنید یا همهٔ مجموعه را ببینید.
                </p>
                <Link href="/shop" className="btn btn-outline mt-6">
                  دیدن همهٔ قطعات
                </Link>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product, index) => (
                  <Reveal key={product.id} delay={Math.min(index, 5) * 50}>
                    <ProductCard product={product} ratio={theme.layout.productImageRatio} priority={index < 2} />
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
