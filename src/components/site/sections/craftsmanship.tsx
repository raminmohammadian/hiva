import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { Reveal } from "@/components/site/reveal";
import type { HomeSectionWithSettings } from "@/lib/catalog";
import { toFaDigits } from "@/lib/utils";

export function parseDetails(body: string | null | undefined) {
  return (body ?? "")
    .split("\n")
    .map((line) => line.split("|").map((part) => part.trim()))
    .filter((parts) => parts[0])
    .map(([title, description = ""]) => ({ title, description }));
}

export function CraftsmanshipSection({ section }: { section: HomeSectionWithSettings }) {
  const details = parseDetails(section.body);
  const imageRight = section.settings.layout !== "image-left";

  return (
    <section className="section-space">
      <div className="container-hiva grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
        <div className={`lg:col-span-5 ${imageRight ? "" : "lg:order-2 lg:col-start-8"}`}>
          <Reveal>
            {section.eyebrow ? <p className="text-[0.78rem] text-sage">{section.eyebrow}</p> : null}
            <h2 className="type-h2 mt-5 whitespace-pre-line">{section.title}</h2>
          </Reveal>
          <Reveal delay={80}>
            <div className="relative mt-8 aspect-[4/3] overflow-hidden bg-surface">
              {section.imageUrl ? (
                <Image
                  src={section.imageUrl}
                  alt="جزئیات ساخت لباس"
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover"
                />
              ) : null}
            </div>
          </Reveal>
          {section.ctaLabel && section.ctaHref ? (
            <Reveal delay={120}>
              <Link href={section.ctaHref} className="link-underline mt-7 inline-flex text-ink">
                {section.ctaLabel} <ArrowUpLeft className="size-3.5" />
              </Link>
            </Reveal>
          ) : null}
        </div>

        <div className={`lg:col-span-6 ${imageRight ? "lg:col-start-7" : "lg:order-1 lg:col-start-1"}`}>
          <ul className="border-t border-line">
            {details.map((detail, index) => (
              <Reveal as="li" key={detail.title} delay={index * 70}>
                <div className="grid grid-cols-[auto_1fr] gap-5 border-b border-line py-6 sm:gap-8">
                  <span className="text-[0.74rem] text-sage">{toFaDigits(String(index + 1).padStart(2, "0"))}</span>
                  <div>
                    <h3 className="text-2xl leading-snug">{detail.title}</h3>
                    {detail.description ? (
                      <p className="mt-2 max-w-md text-sm leading-8 text-muted">{detail.description}</p>
                    ) : null}
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
