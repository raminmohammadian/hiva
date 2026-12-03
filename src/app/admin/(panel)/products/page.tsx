import Link from "next/link";
import Image from "next/image";
import { Plus, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { deleteProduct } from "@/server/actions/admin-commerce";
import { AdminPageHeader, Badge, Flash, ViewLink } from "@/components/admin/ui";
import { formatMoney } from "@/lib/utils";

type SearchParams = Promise<{ saved?: string; error?: string; q?: string; status?: string }>;

const statusLabels: Record<string, string> = {
  ACTIVE: "فعال",
  DRAFT: "پیش‌نویس",
  ARCHIVED: "بایگانی",
};

export default async function AdminProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = params.q?.trim();
  const status = params.status;

  const products = await db.product.findMany({
    where: {
      ...(q ? { OR: [{ name: { contains: q } }, { slug: { contains: q } }] } : {}),
      ...(status ? { status } : {}),
    },
    include: {
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      category: true,
      variants: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="کاتالوگ"
        title="محصولات"
        description="هر قطعه‌ای که فروخته می‌شود یا برای عمده قیمت می‌گیرد. ساختار برای دسته‌های دیگر پوشاک هم آماده است."
        actions={
          <Link href="/admin/products/new" className="admin-btn admin-btn-primary">
            <Plus className="size-3.5" /> محصول جدید
          </Link>
        }
      />
      <Flash saved={params.saved} error={params.error} />

      <form action="/admin/products" method="get" className="flex flex-wrap items-end gap-2">
        <div className="min-w-[12rem] flex-1">
          <label className="admin-label" htmlFor="q">
            جست‌وجو
          </label>
          <input id="q" name="q" defaultValue={q ?? ""} className="admin-input" placeholder="نام یا شناسه" />
        </div>
        <div className="w-40">
          <label className="admin-label" htmlFor="status">
            وضعیت
          </label>
          <select id="status" name="status" defaultValue={status ?? ""} className="admin-input">
            <option value="">همه</option>
            <option value="ACTIVE">فعال</option>
            <option value="DRAFT">پیش‌نویس</option>
            <option value="ARCHIVED">بایگانی</option>
          </select>
        </div>
        <button type="submit" className="admin-btn admin-btn-ghost">
          فیلتر
        </button>
      </form>

      <div className="admin-card overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr>
              <th>محصول</th>
              <th>دسته</th>
              <th className="hidden sm:table-cell">قیمت</th>
              <th className="hidden md:table-cell">موجودی</th>
              <th>وضعیت</th>
              <th className="text-end">اقدام‌ها</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const stock = product.variants.reduce((sum, variant) => sum + (variant.isActive ? variant.stock : 0), 0);
              return (
                <tr key={product.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="relative size-11 shrink-0 overflow-hidden bg-[#f4f1e9]">
                        {product.images[0] ? (
                          <Image src={product.images[0].url} alt="" fill sizes="44px" className="object-cover" />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[0.84rem]">{product.name}</p>
                        <p className="truncate text-[0.7rem] text-[#8a8b84]">{product.subtitle ?? product.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-[0.78rem] text-[#6f726b]">{product.category.name}</td>
                  <td className="hidden sm:table-cell">{formatMoney(product.priceToman)}</td>
                  <td className="hidden md:table-cell">
                    {stock > 0 ? stock : <span className="text-[#99372a]">۰</span>}
                  </td>
                  <td>
                    <Badge tone={product.status === "ACTIVE" ? "success" : product.status === "DRAFT" ? "warning" : "neutral"}>
                      {statusLabels[product.status] ?? product.status}
                    </Badge>
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      {product.status === "ACTIVE" ? <ViewLink href={`/product/${product.slug}`}>مشاهده</ViewLink> : null}
                      <Link href={`/admin/products/${product.id}`} className="admin-btn admin-btn-ghost">
                        ویرایش
                      </Link>
                      <form action={deleteProduct}>
                        <input type="hidden" name="id" value={product.id} />
                        <button type="submit" className="admin-btn admin-btn-danger px-2" aria-label="حذف محصول">
                          <Trash2 className="size-3.5" />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {products.length === 0 ? (
          <p className="py-8 text-center text-[0.82rem] text-[#8a8b84]">محصولی با این فیلتر پیدا نشد.</p>
        ) : null}
      </div>
    </div>
  );
}
