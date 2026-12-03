import { db } from "@/lib/db";
import { AdminPageHeader, Flash } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/product-form";

type SearchParams = Promise<{ error?: string }>;

export default async function NewProductPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [categories, collections, assets] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    db.collection.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    db.asset.findMany({ orderBy: { createdAt: "desc" }, take: 100, select: { id: true, url: true, alt: true, folder: true } }),
  ]);

  return (
    <div className="space-y-5">
      <AdminPageHeader eyebrow="کاتالوگ" title="محصول جدید" description="قطعه را بسازید، گونه‌ها و تصاویر را اضافه کنید و وقتی آماده شد فعالش کنید." />
      <Flash error={params.error} />
      {categories.length === 0 ? (
        <p className="admin-card p-4 text-[0.84rem] text-[#8a3a2a]">
          پیش از افزودن محصول، حداقل یک دسته بسازید.
        </p>
      ) : (
        <ProductForm categories={categories} collections={collections} assets={assets} />
      )}
    </div>
  );
}
