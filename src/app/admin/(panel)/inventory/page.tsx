import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import {
  addVariant,
  deleteVariant,
  toggleVariant,
  updateVariantStock,
} from "@/server/actions/admin-commerce";
import { AdminPageHeader, Badge, Flash, Section } from "@/components/admin/ui";
import { stockLabel } from "@/lib/utils";

type SearchParams = Promise<{ saved?: string; error?: string }>;

export default async function AdminInventoryPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [variants, products] = await Promise.all([
    db.productVariant.findMany({
      include: { product: { select: { id: true, name: true, status: true } } },
      orderBy: [{ product: { name: "asc" } }, { size: "asc" }],
    }),
    db.product.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  const totalUnits = variants.reduce((sum, variant) => sum + (variant.isActive ? variant.stock : 0), 0);
  const low = variants.filter((variant) => variant.isActive && variant.stock <= 3).length;

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="کاتالوگ"
        title="موجودی"
        description="پایهٔ موجودی در سطح گونه. تاریخچهٔ گردش، سفارش خرید و تخصیص کارگاه از ماژول‌های آینده هستند."
        actions={
          <>
            <span className="admin-btn admin-btn-ghost cursor-default">{totalUnits} عدد در انبار</span>
            <span className="admin-btn admin-btn-ghost cursor-default">{low} کم‌موجود</span>
          </>
        }
      />
      <Flash saved={params.saved} error={params.error} />

      <Section title="افزودن گونه" description="سایز و رنگ رکورد گونه هستند؛ کد SKU باید یکتا باشد.">
        <form action={addVariant} className="grid gap-3 sm:grid-cols-3 lg:grid-cols-7">
          <div className="sm:col-span-2">
            <label className="admin-label">محصول</label>
            <select name="productId" className="admin-input" required>
              <option value="">انتخاب کنید…</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="admin-label">سایز</label>
            <input name="size" className="admin-input" placeholder="M" required dir="ltr" />
          </div>
          <div>
            <label className="admin-label">رنگ</label>
            <input name="color" className="admin-input" placeholder="شیری" required />
          </div>
          <div>
            <label className="admin-label">کد رنگ</label>
            <input name="colorHex" className="admin-input" placeholder="#EDE7DB" dir="ltr" />
          </div>
          <div>
            <label className="admin-label">SKU</label>
            <input name="sku" className="admin-input" placeholder="HV-..." dir="ltr" />
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="admin-label">موجودی</label>
              <input name="stock" type="number" min={0} defaultValue={0} className="admin-input" />
            </div>
            <button type="submit" className="admin-btn admin-btn-primary" aria-label="افزودن گونه">
              <Plus className="size-3.5" />
            </button>
          </div>
        </form>
      </Section>

      <Section title="گونه‌ها" description={`${variants.length} رکورد`}>
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>محصول</th>
                <th>گونه</th>
                <th>SKU</th>
                <th>موجودی</th>
                <th>وضعیت</th>
                <th className="text-end">اقدام‌ها</th>
              </tr>
            </thead>
            <tbody>
              {variants.map((variant) => (
                <tr key={variant.id}>
                  <td>
                    <Link href={`/admin/products/${variant.product.id}`} className="underline underline-offset-4">
                      {variant.product.name}
                    </Link>
                  </td>
                  <td className="text-[0.75rem] text-[#6f726b]">
                    {variant.color} · {variant.size}
                  </td>
                  <td className="font-mono text-[0.68rem] text-[#8a8b84]" dir="ltr">{variant.sku}</td>
                  <td>
                    <form action={updateVariantStock} className="flex items-center gap-1">
                      <input type="hidden" name="id" value={variant.id} />
                      <input
                        name="stock"
                        type="number"
                        min={0}
                        defaultValue={variant.stock}
                        className="admin-input w-16 py-1 text-[0.75rem]"
                        aria-label={`موجودی ${variant.sku}`}
                      />
                      <button type="submit" className="admin-btn admin-btn-ghost px-2">
                        ذخیره
                      </button>
                    </form>
                  </td>
                  <td>
                    <Badge tone={variant.stock === 0 ? "danger" : variant.stock <= 3 ? "warning" : "success"}>
                      {stockLabel(variant.stock)}
                    </Badge>
                    {!variant.isActive ? <span className="ms-1 text-[0.62rem] text-[#9a9b94]">غیرفعال</span> : null}
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <form action={toggleVariant}>
                        <input type="hidden" name="id" value={variant.id} />
                        <button type="submit" className="admin-btn admin-btn-ghost">
                          {variant.isActive ? "غیرفعال کردن" : "فعال کردن"}
                        </button>
                      </form>
                      <form action={deleteVariant}>
                        <input type="hidden" name="id" value={variant.id} />
                        <button type="submit" className="admin-btn admin-btn-danger px-2" aria-label="حذف گونه">
                          <Trash2 className="size-3.5" />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {variants.length === 0 ? <p className="py-6 text-center text-[0.8rem] text-[#8a8b84]">هنوز گونه‌ای ثبت نشده است.</p> : null}
        </div>
      </Section>
    </div>
  );
}
