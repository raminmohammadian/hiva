import Image from "next/image";
import Link from "next/link";
import { formatMoney, toFaDigits } from "@/lib/utils";
import { productRatios, type SiteThemeConfig } from "@/lib/theme";

export type ProductCardData = {
  slug: string;
  name: string;
  subtitle: string | null;
  priceToman: number;
  compareAtPriceToman?: number | null;
  currency?: string;
  images: { url: string; alt: string }[];
  variants?: { size: string; color: string; colorHex: string | null; stock: number }[];
};

export function ProductCard({
  product,
  ratio = "portrait",
  priority = false,
  index,
}: {
  product: ProductCardData;
  ratio?: SiteThemeConfig["layout"]["productImageRatio"];
  priority?: boolean;
  index?: number;
}) {
  const primary = product.images[0];
  const secondary = product.images[1];
  const soldOut = product.variants ? product.variants.every((v) => v.stock <= 0) : false;
  const sizes = Array.from(new Set(product.variants?.map((v) => v.size) ?? []));

  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative overflow-hidden bg-surface" style={{ aspectRatio: productRatios[ratio] }}>
        {primary ? (
          <Image
            src={primary.url}
            alt={primary.alt || product.name}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-[transform,opacity] duration-[900ms] ease-out group-hover:scale-[1.03] group-hover:opacity-0"
          />
        ) : null}
        {secondary ? (
          <Image
            src={secondary.url}
            alt=""
            aria-hidden
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover opacity-0 transition-opacity duration-[900ms] ease-out group-hover:opacity-100"
          />
        ) : null}

        {soldOut ? (
          <span className="absolute right-3 top-3 bg-ivory/90 px-2.5 py-1 text-[0.7rem] text-ink">ناموجود</span>
        ) : null}
        {!soldOut && product.compareAtPriceToman && product.compareAtPriceToman > product.priceToman ? (
          <span className="absolute right-3 top-3 bg-sage px-2.5 py-1 text-[0.7rem] text-ivory">قیمت آرشیو</span>
        ) : null}
        {typeof index === "number" ? (
          <span className="absolute bottom-3 left-3 text-[0.7rem] text-ink/50">
            {toFaDigits(String(index + 1).padStart(2, "0"))}
          </span>
        ) : null}
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="truncate text-[0.98rem] font-medium text-ink">{product.name}</h3>
          {product.subtitle ? <p className="mt-0.5 truncate text-sm text-muted">{product.subtitle}</p> : null}
          {sizes.length > 0 ? (
            <p className="mt-2 text-[0.72rem] text-muted/80">سایز: {sizes.join(" · ")}</p>
          ) : null}
        </div>
        <div className="shrink-0 text-left">
          <p className="text-sm text-ink">{formatMoney(product.priceToman, product.currency ?? "IRT")}</p>
          {product.compareAtPriceToman && product.compareAtPriceToman > product.priceToman ? (
            <p className="mt-0.5 text-xs text-muted line-through">
              {formatMoney(product.compareAtPriceToman, product.currency ?? "IRT")}
            </p>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
