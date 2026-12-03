"use client";

import { useState } from "react";
import Image from "next/image";
import { cx, toFaDigits } from "@/lib/utils";

export function ProductGallery({
  images,
  productName,
}: {
  images: { url: string; alt: string }[];
  productName: string;
}) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  if (!current) {
    return <div className="aspect-[4/5] w-full bg-surface" aria-hidden />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface">
        <Image
          src={current.url}
          alt={current.alt || productName}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 ? (
        <div className="flex gap-3">
          {images.map((image, index) => (
            <button
              key={image.url + index}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`نمایش تصویر ${toFaDigits(index + 1)}`}
              aria-pressed={active === index}
              className={cx(
                "relative aspect-square w-20 overflow-hidden border transition-colors",
                active === index ? "border-ink" : "border-transparent hover:border-line",
              )}
            >
              <Image src={image.url} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
