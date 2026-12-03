import { Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import {
  deleteCategory,
  deleteCollection,
  saveCategory,
  saveCollection,
} from "@/server/actions/admin-commerce";
import { AdminPageHeader, Badge, Flash, Section } from "@/components/admin/ui";
import { MediaField } from "@/components/admin/media-field";

type SearchParams = Promise<{ saved?: string; error?: string }>;

export default async function AdminCategoriesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [categories, collections, assets] = await Promise.all([
    db.category.findMany({ include: { _count: { select: { products: true } } }, orderBy: { sortOrder: "asc" } }),
    db.collection.findMany({ include: { _count: { select: { products: true } } }, orderBy: { sortOrder: "asc" } }),
    db.asset.findMany({ orderBy: { createdAt: "desc" }, take: 100, select: { id: true, url: true, alt: true, folder: true } }),
  ]);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="کاتالوگ"
        title="دسته‌ها و مجموعه‌ها"
        description="دسته‌ها نوع محصول را تعیین می‌کنند. مجموعه‌ها قطعه‌ها را برای روایت‌های فصلی و تحریریه کنار هم می‌چینند."
      />
      <Flash saved={params.saved} error={params.error} />

      <Section
        title="دسته‌ها"
        description="ساختار محصول دسته‌محور است؛ پس انواع آینده مثل شلوار یا بالاپوش بدون تغییر ساختار داده اضافه می‌شوند."
      >
        <div className="space-y-3">
          <details className="rounded border border-[#eee9df] p-3">
            <summary className="cursor-pointer text-[0.8rem]">افزودن دسته</summary>
            <form action={saveCategory} className="mt-3 space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="admin-label">نام</label>
                  <input name="name" className="admin-input" required />
                </div>
                <div>
                  <label className="admin-label">شناسه (اختیاری)</label>
                  <input name="slug" className="admin-input" dir="ltr" />
                </div>
                <div>
                  <label className="admin-label">ترتیب نمایش</label>
                  <input name="sortOrder" type="number" defaultValue={categories.length + 1} className="admin-input" />
                </div>
                <div className="sm:col-span-3">
                  <label className="admin-label">توضیحات</label>
                  <textarea name="description" rows={2} className="admin-input" />
                </div>
              </div>
              <MediaField name="imageUrl" label="تصویر" assets={assets} />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-[0.8rem]">
                  <input type="checkbox" name="isActive" defaultChecked className="size-4 accent-[#202321]" />
                  فعال
                </label>
                <button type="submit" className="admin-btn admin-btn-primary">
                  ایجاد دسته
                </button>
              </div>
            </form>
          </details>

          <ul className="divide-y divide-[#f0ece3]">
            {categories.map((category) => (
              <li key={category.id} className="py-2">
                <details>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-1.5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-[0.82rem]">{category.name}</span>
                      <span className="text-[0.68rem] text-[#8a8b84]" dir="ltr">/{category.slug}</span>
                      <span className="text-[0.66rem] text-[#9a9b94]">{category._count.products} محصول</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={category.isActive ? "success" : "neutral"}>{category.isActive ? "فعال" : "پنهان"}</Badge>
                      <span className="text-[0.68rem] text-[#8a8b84]">ویرایش</span>
                    </div>
                  </summary>
                  <form action={saveCategory} className="mt-3 space-y-3 rounded bg-[#faf8f4] p-3">
                    <input type="hidden" name="id" value={category.id} />
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="admin-label">نام</label>
                        <input name="name" defaultValue={category.name} className="admin-input" required />
                      </div>
                      <div>
                        <label className="admin-label">شناسه</label>
                        <input name="slug" defaultValue={category.slug} className="admin-input" dir="ltr" />
                      </div>
                      <div>
                        <label className="admin-label">ترتیب نمایش</label>
                        <input name="sortOrder" type="number" defaultValue={category.sortOrder} className="admin-input" />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="admin-label">توضیحات</label>
                        <textarea name="description" defaultValue={category.description ?? ""} rows={2} className="admin-input" />
                      </div>
                    </div>
                    <MediaField name="imageUrl" label="تصویر" defaultValue={category.imageUrl ?? ""} assets={assets} />
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 text-[0.8rem]">
                        <input type="checkbox" name="isActive" defaultChecked={category.isActive} className="size-4 accent-[#202321]" />
                        فعال
                      </label>
                      <div className="flex items-center gap-2">
                        <button type="submit" className="admin-btn admin-btn-primary">
                          ذخیرهٔ دسته
                        </button>
                      </div>
                    </div>
                  </form>
                  <form action={deleteCategory} className="mt-2">
                    <input type="hidden" name="id" value={category.id} />
                    <button type="submit" className="admin-btn admin-btn-danger">
                      <Trash2 className="size-3" /> حذف دسته
                    </button>
                  </form>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section title="مجموعه‌ها" description="انتخاب‌های ویژه‌ای که در صفحهٔ اصلی و صفحهٔ مجموعه‌ها نمایش داده می‌شوند.">
        <div className="space-y-3">
          <details className="rounded border border-[#eee9df] p-3">
            <summary className="cursor-pointer text-[0.8rem]">افزودن مجموعه</summary>
            <form action={saveCollection} className="mt-3 space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="admin-label">نام</label>
                  <input name="name" className="admin-input" required />
                </div>
                <div>
                  <label className="admin-label">شناسه (اختیاری)</label>
                  <input name="slug" className="admin-input" dir="ltr" />
                </div>
                <div>
                  <label className="admin-label">ترتیب نمایش</label>
                  <input name="sortOrder" type="number" defaultValue={collections.length + 1} className="admin-input" />
                </div>
                <div className="sm:col-span-3">
                  <label className="admin-label">توضیحات</label>
                  <textarea name="description" rows={2} className="admin-input" />
                </div>
              </div>
              <MediaField name="imageUrl" label="تصویر" assets={assets} />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-[0.8rem]">
                    <input type="checkbox" name="isActive" defaultChecked className="size-4 accent-[#202321]" />
                    فعال
                  </label>
                  <label className="flex items-center gap-2 text-[0.8rem]">
                    <input type="checkbox" name="isFeatured" className="size-4 accent-[#202321]" />
                    ویژه
                  </label>
                </div>
                <button type="submit" className="admin-btn admin-btn-primary">
                  ایجاد مجموعه
                </button>
              </div>
            </form>
          </details>

          <ul className="divide-y divide-[#f0ece3]">
            {collections.map((collection) => (
              <li key={collection.id} className="py-2">
                <details>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-1.5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-[0.82rem]">{collection.name}</span>
                      <span className="text-[0.68rem] text-[#8a8b84]" dir="ltr">/{collection.slug}</span>
                      <span className="text-[0.66rem] text-[#9a9b94]">{collection._count.products} محصول</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {collection.isFeatured ? <Badge tone="info">ویژه</Badge> : null}
                      <Badge tone={collection.isActive ? "success" : "neutral"}>{collection.isActive ? "فعال" : "پنهان"}</Badge>
                      <span className="text-[0.68rem] text-[#8a8b84]">ویرایش</span>
                    </div>
                  </summary>
                  <form action={saveCollection} className="mt-3 space-y-3 rounded bg-[#faf8f4] p-3">
                    <input type="hidden" name="id" value={collection.id} />
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="admin-label">نام</label>
                        <input name="name" defaultValue={collection.name} className="admin-input" required />
                      </div>
                      <div>
                        <label className="admin-label">شناسه</label>
                        <input name="slug" defaultValue={collection.slug} className="admin-input" dir="ltr" />
                      </div>
                      <div>
                        <label className="admin-label">ترتیب نمایش</label>
                        <input name="sortOrder" type="number" defaultValue={collection.sortOrder} className="admin-input" />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="admin-label">توضیحات</label>
                        <textarea name="description" defaultValue={collection.description ?? ""} rows={2} className="admin-input" />
                      </div>
                    </div>
                    <MediaField name="imageUrl" label="تصویر" defaultValue={collection.imageUrl ?? ""} assets={assets} />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 text-[0.8rem]">
                          <input type="checkbox" name="isActive" defaultChecked={collection.isActive} className="size-4 accent-[#202321]" />
                          فعال
                        </label>
                        <label className="flex items-center gap-2 text-[0.8rem]">
                          <input type="checkbox" name="isFeatured" defaultChecked={collection.isFeatured} className="size-4 accent-[#202321]" />
                          ویژه
                        </label>
                      </div>
                      <button type="submit" className="admin-btn admin-btn-primary">
                        ذخیرهٔ مجموعه
                      </button>
                    </div>
                  </form>
                  <form action={deleteCollection} className="mt-2">
                    <input type="hidden" name="id" value={collection.id} />
                    <button type="submit" className="admin-btn admin-btn-danger">
                      <Trash2 className="size-3" /> حذف مجموعه
                    </button>
                  </form>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </div>
  );
}
