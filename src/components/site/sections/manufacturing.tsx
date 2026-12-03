import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/site/reveal";
import { parseDetails } from "@/components/site/sections/craftsmanship";
import type { HomeSectionWithSettings } from "@/lib/catalog";
import { toFaDigits } from "@/lib/utils";

export function ManufacturingSection({ section }: { section: HomeSectionWithSettings }) {
  const capabilities = parseDetails(section.body);
  const intro = capabilities.length === 0 ? section.body : null;
  const capacity = section.settings.capacity;
  const minimums = section.settings.minimums;

  return (
    <section className="bg-surface">
      <div className="container-hiva section-space">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-6">
            <div className="relative aspect-[4/5] overflow-hidden bg-ink/5">
              {section.imageUrl ? (
                <Image
                  src={section.imageUrl}
                  alt="کارگاه تولید هیوا"
                  fill
                  sizes="(min-width: 1024px) 48vw, 100vw"
                  className="object-cover"
                />
              ) : null}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-2 text-[0.74rem] leading-6 text-muted">
              {capacity ? <span>{String(capacity)}</span> : null}
              {minimums ? <span>{String(minimums)}</span> : null}
            </div>
          </Reveal>

          <div className="lg:col-span-6 lg:pt-6">
            <Reveal>
              {section.eyebrow ? <p className="text-[0.78rem] text-sage">{section.eyebrow}</p> : null}
              <h2 className="type-h2 mt-5">{section.title}</h2>
              {intro ? <p className="mt-5 text-sm leading-8 text-muted">{intro}</p> : null}
            </Reveal>

            <ul className="mt-9 divide-y divide-line border-y border-line">
              {capabilities.map((item, index) => (
                <Reveal as="li" key={item.title} delay={index * 60}>
                  <div className="grid grid-cols-[auto_1fr] gap-5 py-4">
                    <span className="text-[0.74rem] text-sage">{toFaDigits(String(index + 1).padStart(2, "0"))}</span>
                    <div>
                      <h3 className="text-[0.98rem] font-medium">{item.title}</h3>
                      <p className="mt-1 text-sm leading-7 text-muted">{item.description}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </ul>

            <Reveal delay={120} className="mt-9">
              <div className="flex flex-col gap-3 sm:flex-row">
                {section.ctaLabel && section.ctaHref ? (
                  <Link href={section.ctaHref} className="btn btn-primary">
                    {section.ctaLabel}
                  </Link>
                ) : null}
                {section.secondaryLabel && section.secondaryHref ? (
                  <Link href={section.secondaryHref} className="btn btn-outline">
                    {section.secondaryLabel}
                  </Link>
                ) : null}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
