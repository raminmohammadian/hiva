import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { Reveal } from "@/components/site/reveal";
import type { HomeSectionWithSettings } from "@/lib/catalog";

export function BrandStorySection({ section }: { section: HomeSectionWithSettings }) {
  const paragraphs = (section.body ?? "").split("\n\n").filter(Boolean);
  const imageRight = section.settings.layout !== "image-left";

  return (
    <section className="section-space">
      <div className="container-hiva grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <Reveal className={`relative lg:col-span-5 ${imageRight ? "" : "lg:order-2 lg:col-start-8"}`}>
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface">
            {section.imageUrl ? (
              <Image
                src={section.imageUrl}
                alt={section.title ?? "داخل آتلیه هیوا"}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            ) : null}
          </div>
          <div className="absolute -bottom-6 -left-4 hidden bg-ivory px-5 py-4 sm:block lg:-left-8">
            <p className="text-3xl leading-none">۱۳۹۸</p>
            <p className="mt-1.5 text-[0.7rem] text-muted">سال تأسیس آتلیه</p>
          </div>
        </Reveal>

        <div className={`lg:col-span-6 ${imageRight ? "lg:col-start-7" : "lg:order-1 lg:col-start-1"}`}>
          <Reveal>
            {section.eyebrow ? <p className="text-[0.78rem] text-sage">{section.eyebrow}</p> : null}
            <h2 className="type-h2 mt-5 whitespace-pre-line">{section.title}</h2>
          </Reveal>
          <Reveal delay={100}>
            <div className="mt-7 space-y-4 text-[0.95rem] leading-8 text-muted">
              {paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
            {section.ctaLabel && section.ctaHref ? (
              <Link href={section.ctaHref} className="link-underline mt-9 inline-flex text-ink">
                {section.ctaLabel} <ArrowUpLeft className="size-3.5" />
              </Link>
            ) : null}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
