import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/site/reveal";
import type { HomeSectionWithSettings } from "@/lib/catalog";

export function EditorialSection({ section }: { section: HomeSectionWithSettings }) {
  return (
    <section className="bg-ink text-ivory">
      <div className="grid lg:grid-cols-2">
        <div className="relative min-h-[22rem] lg:min-h-[38rem]">
          {section.imageUrl ? (
            <Image
              src={section.imageUrl}
              alt={section.subtitle ?? "ادیتوریال هیوا"}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          ) : null}
        </div>
        <div className="flex flex-col justify-center px-[clamp(1.15rem,4vw,3.5rem)] py-[clamp(3.5rem,7vw,6rem)]">
          <Reveal>
            {section.eyebrow ? <p className="text-[0.78rem] text-ivory/55">{section.eyebrow}</p> : null}
            <blockquote className="mt-7">
              <p className="type-h2 whitespace-pre-line text-ivory">{section.title}</p>
              {section.body ? (
                <p className="mt-8 max-w-md text-sm leading-8 text-ivory/70">{section.body}</p>
              ) : null}
              {section.settings.attribution ? (
                <cite className="mt-6 block text-[0.78rem] not-italic leading-6 text-ivory/45">
                  {String(section.settings.attribution)}
                </cite>
              ) : null}
            </blockquote>
            {section.ctaLabel && section.ctaHref ? (
              <Link href={section.ctaHref} className="btn btn-ghost-light mt-10 self-start">
                {section.ctaLabel}
              </Link>
            ) : null}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
