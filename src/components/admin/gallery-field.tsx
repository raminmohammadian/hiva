"use client";

import { useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { MediaField, type PickerAsset } from "@/components/admin/media-field";

export function GalleryField({
  assets,
  initial,
}: {
  assets: PickerAsset[];
  initial: string[];
}) {
  const [urls, setUrls] = useState<string[]>(initial);
  const [pickerKey, setPickerKey] = useState(0);

  const add = (url: string) => {
    if (!url) return;
    setUrls((prev) => (prev.includes(url) ? prev : [...prev, url].slice(0, 8)));
    setPickerKey((key) => key + 1);
  };

  const remove = (index: number) => setUrls((prev) => prev.filter((_, i) => i !== index));
  const move = (index: number, direction: -1 | 1) => {
    setUrls((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  return (
    <div className="space-y-3">
      <input type="hidden" name="imageUrls" value={urls.join("\n")} />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {urls.map((url, index) => (
          <div key={`${url}-${index}`} className="group relative border border-[#ddd7cb] bg-[#f4f1e9]">
            <div className="relative aspect-[4/5]">
              <Image src={url} alt="" fill sizes="140px" className="object-cover" />
            </div>
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/45 px-1 py-0.5">
              <div className="flex gap-1 text-[0.6rem] text-white">
                <button type="button" onClick={() => move(index, -1)} aria-label="جابه‌جایی به راست (زودتر)" className="px-1">
                  →
                </button>
                <button type="button" onClick={() => move(index, 1)} aria-label="جابه‌جایی به چپ (دیرتر)" className="px-1">
                  ←
                </button>
              </div>
              <button type="button" onClick={() => remove(index)} aria-label="حذف تصویر" className="px-1 text-white">
                <X className="size-3" />
              </button>
            </div>
            {index === 0 ? (
              <span className="absolute start-1 top-1 bg-[#202321] px-1 py-0.5 text-[0.58rem] text-white">
                تصویر اصلی
              </span>
            ) : null}
          </div>
        ))}
        {urls.length === 0 ? (
          <div className="col-span-3 flex aspect-[4/5] items-center justify-center border border-dashed border-[#ddd7cb] text-[0.72rem] text-[#9a9b94] sm:col-span-4">
            هنوز تصویری نیست
          </div>
        ) : null}
      </div>

      <MediaField
        key={pickerKey}
        name="__imagePicker"
        label="افزودن تصویر"
        defaultValue=""
        assets={assets}
        hint="یک تصویر موجود انتخاب کنید یا تصویر تازه بارگذاری کنید — به انتهای گالری اضافه می‌شود."
        onValueChange={add}
      />
    </div>
  );
}
