"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { cx, toFaDigits } from "@/lib/utils";

type Facets = {
  categories: { id: string; name: string; slug: string; _count: { products: number } }[];
  collections: { id: string; name: string; slug: string; _count: { products: number } }[];
  sizes: string[];
  colors: { name: string; hex: string | null }[];
};

export function ShopFilters({
  facets,
  current,
  total,
}: {
  facets: Facets;
  current: Record<string, string | undefined>;
  total: number;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const submit = () => formRef.current?.requestSubmit();

  return (
    <form ref={formRef} action="/shop" method="get" className="space-y-8" aria-label="فیلتر محصولات">
      <div className="relative">
        <Search
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted"
          strokeWidth={1.6}
        />
        <input
          type="search"
          name="q"
          defaultValue={current.q}
          placeholder="جست‌وجو در مجموعه"
          className="field pr-9"
          aria-label="جست‌وجوی محصولات"
        />
      </div>

      <fieldset>
        <legend className="field-label">دسته‌بندی</legend>
        <div className="mt-3 space-y-2">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="radio"
              name="category"
              value=""
              defaultChecked={!current.category}
              onChange={submit}
              className="size-4 accent-[var(--ink)]"
            />
            همهٔ قطعات
          </label>
          {facets.categories.map((category) => (
            <label key={category.id} className="flex cursor-pointer items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-2.5">
                <input
                  type="radio"
                  name="category"
                  value={category.slug}
                  defaultChecked={current.category === category.slug}
                  onChange={submit}
                  className="size-4 accent-[var(--ink)]"
                />
                {category.name}
              </span>
              <span className="text-[0.72rem] text-muted">{toFaDigits(category._count.products)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="field-label">مجموعه</legend>
        <div className="mt-3 space-y-2">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="radio"
              name="collection"
              value=""
              defaultChecked={!current.collection}
              onChange={submit}
              className="size-4 accent-[var(--ink)]"
            />
            همهٔ مجموعه‌ها
          </label>
          {facets.collections.map((collection) => (
            <label key={collection.id} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="radio"
                name="collection"
                value={collection.slug}
                defaultChecked={current.collection === collection.slug}
                onChange={submit}
                className="size-4 accent-[var(--ink)]"
              />
              {collection.name}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="field-label">سایز</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {facets.sizes.map((size) => (
            <button
              key={size}
              type="submit"
              name="size"
              value={current.size === size ? "" : size}
              className={cx(
                "min-h-9 min-w-11 border px-3 text-sm transition-colors",
                current.size === size ? "border-ink bg-ink text-ivory" : "border-line text-ink hover:border-ink",
              )}
              aria-pressed={current.size === size}
            >
              {size}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="field-label">رنگ</legend>
        <div className="mt-3 space-y-2">
          {facets.colors.map((color) => (
            <label key={color.name} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="radio"
                name="color"
                value={color.name}
                defaultChecked={current.color === color.name}
                onChange={submit}
                className="size-4 accent-[var(--ink)]"
              />
              <span
                className="size-3.5 rounded-full border border-line"
                style={{ backgroundColor: color.hex ?? "#ccc" }}
                aria-hidden
              />
              {color.name}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm">
        <input
          type="checkbox"
          name="availability"
          value="in-stock"
          defaultChecked={current.availability === "in-stock"}
          onChange={submit}
          className="size-4 accent-[var(--ink)]"
        />
        فقط کالاهای موجود
      </label>

      <div className="flex items-center justify-between border-t border-line pt-4">
        <span className="text-xs text-muted">{toFaDigits(total)} قطعه</span>
        <button
          type="button"
          onClick={() => router.push("/shop")}
          className="inline-flex items-center gap-1 text-[0.76rem] text-muted hover:text-ink"
        >
          <X className="size-3.5" /> پاک کردن
        </button>
      </div>
    </form>
  );
}

export function ShopSort({ value, current }: { value?: string; current?: Record<string, string | undefined> }) {
  return (
    <form action="/shop" method="get" className="flex items-center gap-2">
      {["q", "category", "collection", "size", "color", "availability"].map((key) =>
        current?.[key] ? <input key={key} type="hidden" name={key} value={current[key]} /> : null,
      )}
      <label htmlFor="sort" className="text-[0.76rem] text-muted">
        مرتب‌سازی
      </label>
      <select
        id="sort"
        name="sort"
        defaultValue={value ?? "featured"}
        className="field min-h-10 w-auto py-2 text-sm"
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
      >
        <option value="featured">منتخب</option>
        <option value="price-asc">ارزان به گران</option>
        <option value="price-desc">گران به ارزان</option>
        <option value="name">نام (الفبا)</option>
      </select>
    </form>
  );
}
