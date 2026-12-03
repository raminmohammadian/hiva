import { Hero, type HeroBanner } from "@/components/site/hero";
import { BrandStorySection } from "@/components/site/sections/brand-story";
import { SignatureSection } from "@/components/site/sections/signature";
import { CraftsmanshipSection } from "@/components/site/sections/craftsmanship";
import { EditorialSection } from "@/components/site/sections/editorial";
import { ManufacturingSection } from "@/components/site/sections/manufacturing";
import { ShopEntrySection } from "@/components/site/sections/shop-entry";
import { CampaignStrip } from "@/components/site/sections/campaign";
import type { HeroLikeBanner } from "@/components/site/sections/campaign";
import type { HomeSectionWithSettings } from "@/lib/catalog";
import type { ProductCardData } from "@/components/site/product-card";
import type { SiteThemeConfig } from "@/lib/theme";

export function SectionRenderer({
  section,
  heroBanner,
  promoBanner,
  products,
  ratio,
}: {
  section: HomeSectionWithSettings;
  heroBanner: HeroBanner | null;
  promoBanner: HeroLikeBanner | null;
  products: ProductCardData[];
  ratio: SiteThemeConfig["layout"]["productImageRatio"];
}) {
  switch (section.type) {
    case "hero":
      return <Hero banner={heroBanner} fallbackTitle={section.title ?? "Made slowly.\nWorn for years."} />;
    case "brand-story":
      return <BrandStorySection section={section} />;
    case "signature":
      return <SignatureSection section={section} products={products} />;
    case "craftsmanship":
      return <CraftsmanshipSection section={section} />;
    case "editorial":
      return <EditorialSection section={section} />;
    case "manufacturing":
      return <ManufacturingSection section={section} />;
    case "campaign":
      return <CampaignStrip banner={promoBanner} />;
    case "shop-entry":
      return <ShopEntrySection section={section} products={products} ratio={ratio} />;
    default:
      return null;
  }
}
