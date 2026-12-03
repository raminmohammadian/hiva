import Image from "next/image";
import { Reveal } from "@/components/site/reveal";

export function PageHeader({
  eyebrow,
  title,
  description,
  imageUrl,
  compact = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  imageUrl?: string;
  compact?: boolean;
}) {
  if (imageUrl) {
    return (
      <section className="relative bg-ink">
        <div className={`relative overflow-hidden ${compact ? "h-[16rem] sm:h-[19rem]" : "h-[22rem] sm:h-[26rem]"}`}>
          <Image src={imageUrl} alt="" fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#181a18]/85 via-[#181a18]/45 to-[#181a18]/20" />
          <div className="container-hiva relative flex h-full flex-col justify-end pb-9 text-start">
            {eyebrow ? <p className="text-[0.78rem] text-ivory/65">{eyebrow}</p> : null}
            <h1 className="type-h2 mt-3 text-ivory">{title}</h1>
            {description ? <p className="mt-3 max-w-2xl text-sm leading-7 text-ivory/75">{description}</p> : null}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="border-b border-line">
      <div className="container-hiva flex flex-col gap-4 pb-10 pt-12 sm:pb-14 sm:pt-16">
        <Reveal>
          {eyebrow ? <p className="text-[0.78rem] text-sage">{eyebrow}</p> : null}
          <h1 className="type-h2 mt-3">{title}</h1>
          {description ? <p className="mt-4 max-w-2xl text-sm leading-8 text-muted">{description}</p> : null}
        </Reveal>
      </div>
    </section>
  );
}
