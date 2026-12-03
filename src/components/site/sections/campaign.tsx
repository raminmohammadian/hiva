import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { Reveal } from "@/components/site/reveal";

export type HeroLikeBanner = {
  kicker: string | null;
  title: string;
  subtitle: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  imageUrl: string;
  mobileImageUrl: string | null;
  focalX: number;
  focalY: number;
  overlay: number;
};

export function CampaignStrip({ banner }: { banner: HeroLikeBanner | null }) {
  if (!banner) return null;

  return (
    <section className="container-hiva">
      <Reveal>
        <div className="relative overflow-hidden bg-ink">
          <div className="relative h-[24rem] sm:h-[26rem]">
            <Image
              src={banner.mobileImageUrl || banner.imageUrl}
              alt=""
              fill
              sizes="100vw"
              className="object-cover sm:hidden"
              style={{ objectPosition: `${banner.focalX}% ${banner.focalY}%` }}
            />
            <Image
              src={banner.imageUrl}
              alt=""
              fill
              sizes="100vw"
              className="hidden object-cover sm:block"
              style={{ objectPosition: `${banner.focalX}% ${banner.focalY}%` }}
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(270deg, rgba(24,26,24,${Math.min(0.85, banner.overlay / 100 + 0.3)}) 0%, rgba(24,26,24,${banner.overlay / 100}) 55%, rgba(24,26,24,0.08) 100%)`,
              }}
            />
            <div className="relative flex h-full flex-col justify-end p-7 text-start sm:justify-center sm:p-12 lg:p-16">
              <div className="max-w-md">
                {banner.kicker ? <p className="text-[0.76rem] text-ivory/65">{banner.kicker}</p> : null}
                <h2 className="type-h3 mt-4 text-ivory">{banner.title}</h2>
                {banner.subtitle ? (
                  <p className="mt-3 text-sm leading-7 text-ivory/75">{banner.subtitle}</p>
                ) : null}
                {banner.ctaLabel && banner.ctaHref ? (
                  <Link href={banner.ctaHref} className="link-underline mt-6 inline-flex text-ivory">
                    {banner.ctaLabel} <ArrowUpLeft className="size-3.5" />
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
