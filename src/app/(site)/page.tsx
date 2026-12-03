import { getBanners, getHomeSections, getFeaturedProducts } from "@/lib/catalog";
import { getPublishedTheme } from "@/lib/settings";
import { SectionRenderer } from "@/components/site/section-renderer";
import { Hero } from "@/components/site/hero";
import type { HeroBanner } from "@/components/site/hero";

export const revalidate = 0;

export default async function HomePage() {
  const [sections, heroBanners, promoBanners, products, theme] = await Promise.all([
    getHomeSections(),
    getBanners("HOMEPAGE_HERO"),
    getBanners("HOMEPAGE_PROMO"),
    getFeaturedProducts(6),
    getPublishedTheme(),
  ]);

  const heroBanner = (heroBanners[0] ?? null) as HeroBanner | null;
  const hasHero = sections.some((section) => section.type === "hero");

  return (
    <>
      {!hasHero ? <Hero banner={heroBanner} fallbackTitle={"آرام دوخته می‌شوند.\nسال‌ها پوشیده می‌شوند."} /> : null}
      {sections.map((section) => (
        <SectionRenderer
          key={section.id}
          section={section}
          heroBanner={heroBanner}
          promoBanner={promoBanners[0] ?? null}
          products={products}
          ratio={theme.layout.productImageRatio}
        />
      ))}
      {sections.length === 0 ? (
        <section className="container-hiva section-space">
          <h1 className="type-h2">صفحهٔ اصلی در حال آماده‌سازی است.</h1>
          <p className="mt-3 text-sm text-muted">بخش‌های صفحهٔ اصلی را در پنل مدیریت فعال کنید.</p>
        </section>
      ) : null}
    </>
  );
}
