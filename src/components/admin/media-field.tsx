"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { ImageIcon, Upload, X, Check } from "lucide-react";
import { uploadMedia } from "@/server/actions/admin-content";
import { cx } from "@/lib/utils";

export type PickerAsset = { id: string; url: string; alt: string; folder: string };

export function MediaField({
  name,
  label,
  defaultValue = "",
  assets,
  hint,
  required,
  onValueChange,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  assets: PickerAsset[];
  hint?: string;
  required?: boolean;
  onValueChange?: (value: string) => void;
}) {
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [library, setLibrary] = useState(assets);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const update = (next: string) => {
    setValue(next);
    onValueChange?.(next);
  };

  const upload = (file: File) => {
    setUploadError(null);
    const formData = new FormData();
    formData.set("file", file);
    formData.set("folder", "library");
    startTransition(async () => {
      const result = await uploadMedia({ status: "idle" }, formData);
      if (result.status === "success" && result.data?.url) {
        const url = String(result.data.url);
        setLibrary((prev) => [{ id: String(result.data?.id ?? url), url, alt: "", folder: "library" }, ...prev]);
        update(url);
      } else {
        setUploadError(result.message ?? "بارگذاری تصویر انجام نشد.");
      }
    });
  };

  return (
    <div>
      <label className="admin-label">
        {label}
        {required ? <span className="text-[#99372a]"> *</span> : null}
      </label>

      <div className="flex flex-wrap items-start gap-3">
        <div className="relative h-20 w-16 shrink-0 overflow-hidden border border-[#ddd7cb] bg-[#f4f1e9]">
          {value ? (
            <Image src={value} alt="" fill sizes="64px" className="object-cover" />
          ) : (
            <span className="flex h-full items-center justify-center text-[#b0aca1]">
              <ImageIcon className="size-4" />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <input
            type="text"
            name={name}
            value={value}
            onChange={(event) => update(event.target.value)}
            className="admin-input"
            placeholder="مسیر /media/… یا بارگذاری"
            required={required}
            dir="ltr"
          />
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setOpen(true)} className="admin-btn admin-btn-ghost">
              انتخاب از کتابخانه
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="admin-btn admin-btn-ghost"
              disabled={pending}
            >
              <Upload className="size-3" /> {pending ? "در حال بارگذاری…" : "بارگذاری"}
            </button>
            {value ? (
              <button type="button" onClick={() => update("")} className="text-[0.7rem] text-[#8a8b84] hover:text-[#202321]">
                پاک کردن
              </button>
            ) : null}
          </div>
          {hint ? <p className="mt-1 text-[0.68rem] text-[#9a9b94]">{hint}</p> : null}
          {uploadError ? <p className="mt-1 text-[0.7rem] text-[#99372a]">{uploadError}</p> : null}
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) upload(file);
          event.target.value = "";
        }}
      />

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4" role="dialog" aria-modal="true" aria-label="کتابخانهٔ رسانه">
          <div className="flex max-h-[80vh] w-full max-w-3xl flex-col border border-[#ddd7cb] bg-[#fbf9f4]">
            <div className="flex items-center justify-between border-b border-[#e5e0d6] px-4 py-3">
              <p className="text-[0.85rem]">کتابخانهٔ رسانه</p>
              <button type="button" onClick={() => setOpen(false)} aria-label="بستن" className="text-[#6f726b] hover:text-[#202321]">
                <X className="size-4" />
              </button>
            </div>
            <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-4 sm:grid-cols-4">
              {library.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    update(asset.url);
                    setOpen(false);
                  }}
                  className={cx(
                    "group relative aspect-[4/5] overflow-hidden border bg-[#f4f1e9]",
                    value === asset.url ? "border-[#202321]" : "border-transparent hover:border-[#c9c2b4]",
                  )}
                >
                  <Image src={asset.url} alt={asset.alt} fill sizes="180px" className="object-cover" />
                  {value === asset.url ? (
                    <span className="absolute start-1 top-1 bg-[#202321] p-0.5 text-[#f6f3ea]">
                      <Check className="size-3" />
                    </span>
                  ) : null}
                </button>
              ))}
              {library.length === 0 ? (
                <p className="col-span-full py-8 text-center text-[0.78rem] text-[#8a8b84]">
                  کتابخانه خالی است. ابتدا یک تصویر بارگذاری کنید.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
