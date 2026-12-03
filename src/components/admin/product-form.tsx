import Link from "next/link";
import { saveProduct } from "@/server/actions/admin-commerce";
import { GalleryField } from "@/components/admin/gallery-field";
import { MediaField, type PickerAsset } from "@/components/admin/media-field";
import { Section } from "@/components/admin/ui";
import { tomanToInput } from "@/lib/admin-utils";

type ProductRecord = {
  id: string;
  name: string;
  slug: string;
  subtitle: string | null;
  description: string;
  story: string | null;
  categoryId: string;
  collectionId: string | null;
  priceToman: number;
  compareAtPriceToman: number | null;
  wholesalePriceToman: number | null;
  moq: number | null;
  material: string | null;
  care: string | null;
  origin: string | null;
  status: string;
  isFeatured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  images: { url: string }[];
  variants: { size: string; color: string; colorHex: string | null; sku: string; stock: number; priceDeltaToman: number }[];
};

export function ProductForm({
  product,
  categories,
  collections,
  assets,
}: {
  product?: ProductRecord | null;
  categories: { id: string; name: string }[];
  collections: { id: string; name: string }[];
  assets: PickerAsset[];
}) {
  const variantLines = product
    ? product.variants
        .map((variant) => `${variant.size}|${variant.color}|${variant.colorHex ?? ""}|${variant.sku}|${variant.stock}|${variant.priceDeltaToman}`)
        .join("\n")
    : "S|شیری|#EDE7DB|HV-SKU-S|6|0\nM|شیری|#EDE7DB|HV-SKU-M|10|0\nL|شیری|#EDE7DB|HV-SKU-L|8|0";

  return (
    <form action={saveProduct} className="space-y-4">
      <input type="hidden" name="id" value={product?.id ?? ""} />

      <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <div className="space-y-4">
          <Section title="محصول" description="نام، روایت و جزئیات معرفی.">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="admin-label">نام</label>
                <input name="name" defaultValue={product?.name ?? ""} className="admin-input" required />
              </div>
              <div>
                <label className="admin-label">شناسه (slug)</label>
                <input name="slug" defaultValue={product?.slug ?? ""} className="admin-input" placeholder="از نام ساخته می‌شود" dir="ltr" />
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label">زیرعنوان</label>
                <input name="subtitle" defaultValue={product?.subtitle ?? ""} className="admin-input" placeholder="آکسفورد فشردهٔ شیری" />
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label">توضیحات</label>
                <textarea name="description" defaultValue={product?.description ?? ""} rows={4} className="admin-input" required />
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label">روایت قطعه (اختیاری)</label>
                <textarea name="story" defaultValue={product?.story ?? ""} rows={3} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">پارچه</label>
                <input name="material" defaultValue={product?.material ?? ""} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">نگهداری</label>
                <input name="care" defaultValue={product?.care ?? ""} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">محل ساخت</label>
                <input name="origin" defaultValue={product?.origin ?? "ساخته‌شده در آتلیهٔ هیوا"} className="admin-input" />
              </div>
            </div>
          </Section>

          <Section title="گالری" description="تصویر اول تصویر کارت محصول است؛ تصویر دوم در هاور نمایش داده می‌شود.">
            <GalleryField assets={assets} initial={product?.images.map((image) => image.url) ?? ["/media/product-oxford.jpg"]} />
          </Section>

          <Section title="گونه‌ها" description="هر خط یک گونه: سایز | رنگ | کد رنگ | SKU | موجودی | اختلاف قیمت (تومان).">
            <textarea name="variantLines" defaultValue={variantLines} rows={8} className="admin-input font-mono text-[0.76rem]" dir="ltr" />
            <p className="mt-1 text-[0.72rem] text-[#9a9b94]">
              ذخیره، گونه‌های این محصول را جایگزین می‌کند. برای تغییر روزانهٔ موجودی از بخش موجودی استفاده کنید.
            </p>
          </Section>
        </div>

        <div className="space-y-4">
          <Section title="دسته‌بندی">
            <div className="space-y-3">
              <div>
                <label className="admin-label">دسته</label>
                <select name="categoryId" defaultValue={product?.categoryId ?? ""} className="admin-input" required>
                  <option value="">انتخاب کنید…</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="admin-label">مجموعه</label>
                <select name="collectionId" defaultValue={product?.collectionId ?? ""} className="admin-input">
                  <option value="">بدون مجموعه</option>
                  {collections.map((collection) => (
                    <option key={collection.id} value={collection.id}>
                      {collection.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="admin-label">وضعیت</label>
                <select name="status" defaultValue={product?.status ?? "DRAFT"} className="admin-input">
                  <option value="DRAFT">پیش‌نویس</option>
                  <option value="ACTIVE">فعال — نمایش در فروشگاه</option>
                  <option value="ARCHIVED">بایگانی</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-[0.82rem]">
                <input type="checkbox" name="isFeatured" defaultChecked={product?.isFeatured ?? false} className="size-4 accent-[#202321]" />
                نمایش در صفحهٔ اصلی
              </label>
            </div>
          </Section>

          <Section title="قیمت‌گذاری">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="admin-label">قیمت خرده (تومان)</label>
                <input name="price" defaultValue={tomanToInput(product?.priceToman ?? 0)} className="admin-input" required />
              </div>
              <div>
                <label className="admin-label">قیمت پیش از تخفیف (تومان)</label>
                <input name="compareAtPriceToman" defaultValue={tomanToInput(product?.compareAtPriceToman)} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">قیمت عمده (تومان)</label>
                <input name="wholesalePriceToman" defaultValue={tomanToInput(product?.wholesalePriceToman)} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">حداقل سفارش عمده</label>
                <input name="moq" type="number" min={0} defaultValue={product?.moq ?? ""} className="admin-input" />
              </div>
            </div>
          </Section>

          <Section title="سئو" description="اختیاری — برای نتایج جست‌وجو.">
            <div className="space-y-3">
              <div>
                <label className="admin-label">عنوان سئو</label>
                <input name="seoTitle" defaultValue={product?.seoTitle ?? ""} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">توضیحات سئو</label>
                <textarea name="seoDescription" defaultValue={product?.seoDescription ?? ""} rows={2} className="admin-input" />
              </div>
            </div>
          </Section>
        </div>
      </div>

      <div className="sticky bottom-0 flex items-center justify-between gap-3 border-t border-[#e5e0d6] bg-[#f6f4ef]/95 py-3 backdrop-blur">
        <Link href="/admin/products" className="admin-btn admin-btn-ghost">
          انصراف
        </Link>
        <button type="submit" className="admin-btn admin-btn-primary">
          {product ? "ذخیرهٔ محصول" : "ایجاد محصول"}
        </button>
      </div>
    </form>
  );
}
