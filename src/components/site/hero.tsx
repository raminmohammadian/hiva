import Image from "next/image";
import Link from "next/link";
import { ArrowDownLeft } from "lucide-react";

export type HeroBanner = {
  kicker: string | null;
  title: string;
  subtitle: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  secondaryLabel: string | null;
  secondaryHref: string | null;
  imageUrl: string;
  mobileImageUrl: string | null;
  focalX: number;
  focalY: number;
  scale: number;
  overlay: number;
  textAlign: string;
};

const values = ["برش و دوخت در آتلیه", "تولید محدود", "تعمیر مادام‌العمر", "الیاف طبیعی"];

export function Hero({ banner, fallbackTitle }: { banner: HeroBanner | null; fallbackTitle: string }) {
  const title = banner?.title ?? fallbackTitle;
  const image = banner?.imageUrl ?? "/media/hero-desktop.jpg";
  const mobileImage = banner?.mobileImageUrl || image;
  const overlay = Math.min(80, Math.max(0, banner?.overlay ?? 30)) / 100;
  const centered = banner?.textAlign === "center";

  return (
    <section className="relative bg-ink">
      <div className="relative h-[calc(100svh-9.5rem)] min-h-[34rem] overflow-hidden lg:h-[calc(100svh-8.4rem)]">
        <Image
          src={mobileImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover md:hidden"
          style={{ objectPosition: `${banner?.focalX ?? 50}% ${banner?.focalY ?? 50}%` }}
        />
        <Image
          src={image}
          alt=""
          fill
          priority
          sizes="100vw"
          className="hidden object-cover md:block"
          style={{
            objectPosition: `${banner?.focalX ?? 50}% ${banner?.focalY ?? 50}%`,
            transform: `scale(${(banner?.scale ?? 100) / 100})`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to top, rgba(24,26,24,${Math.min(0.92, overlay + 0.34)}) 0%, rgba(24,26,24,${overlay * 0.55}) 45%, rgba(24,26,24,${overlay * 0.25}) 100%)`,
          }}
        />

        <div className="container-hiva relative flex h-full flex-col justify-between pb-10 pt-12 lg:pb-14">
          <div className="hero-enter flex items-center justify-between gap-4 text-ivory/80">
            <span className="text-[0.78rem] text-ivory/80">{banner?.kicker ?? "آتلیه شماره ۰۱ — بهار ۱۴۰۵"}</span>
            <span className="hidden text-[0.72rem] leading-6 text-ivory/60 sm:block">
              از ۱۳۹۸ · پوشاک مردانه و تولید
            </span>
          </div>

          <div className={`flex w-full flex-col ${centered ? "items-center text-center" : "items-start text-start"} hero-enter-late`}>
            <div className={`w-full ${centered ? "mx-auto max-w-3xl" : "max-w-2xl"}`}>
              <h1 className="type-h1 whitespace-pre-line text-ivory">{title}</h1>
              <div className={`mt-6 h-px w-24 bg-ivory/50 hero-rule ${centered ? "mx-auto" : ""}`} aria-hidden />
              {banner?.subtitle ? (
                <p className="mt-6 max-w-xl text-[0.98rem] leading-8 text-ivory/80">{banner.subtitle}</p>
              ) : null}
              <div className={`mt-8 flex flex-col gap-3 sm:flex-row sm:items-center ${centered ? "sm:justify-center" : ""}`}>
                {banner?.ctaLabel && banner.ctaHref ? (
                  <Link href={banner.ctaHref} className="btn btn-light">
                    {banner.ctaLabel}
                    <ArrowDownLeft className="size-4" aria-hidden />
                  </Link>
                ) : (
                  <Link href="/shop" className="btn btn-light">
                    دیدن مجموعه
                    <ArrowDownLeft className="size-4" aria-hidden />
                  </Link>
                )}
                {banner?.secondaryLabel && banner.secondaryHref ? (
                  <Link href={banner.secondaryHref} className="btn btn-ghost-light">
                    {banner.secondaryLabel}
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-ivory/15">
        <div className="container-hiva flex flex-wrap items-center gap-x-8 gap-y-2 py-4">
          {values.map((value) => (
            <span key={value} className="text-[0.74rem] leading-6 text-ivory/50">
              {value}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
