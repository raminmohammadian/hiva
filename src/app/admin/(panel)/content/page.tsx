import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { deleteCmsPage, saveCmsPage } from "@/server/actions/admin-content";
import { AdminPageHeader, Badge, Flash, Section, ViewLink } from "@/components/admin/ui";
import { MediaField } from "@/components/admin/media-field";
import { formatDate } from "@/lib/utils";

type SearchParams = Promise<{ saved?: string; error?: string; edit?: string; new?: string }>;

const statusLabels: Record<string, string> = {
  DRAFT: "پیش‌نویس",
  PUBLISHED: "منتشرشده",
};

export default async function AdminContentPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [pages, assets] = await Promise.all([
    db.cmsPage.findMany({ where: { NOT: { slug: "__settings" } }, orderBy: { updatedAt: "desc" } }),
    db.asset.findMany({ orderBy: { createdAt: "desc" }, take: 100, select: { id: true, url: true, alt: true, folder: true } }),
  ]);

  const editing = params.new ? null : pages.find((page) => page.id === params.edit) ?? null;
  const showForm = Boolean(params.new || editing);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="فروشگاه"
        title="محتوای وب‌سایت"
        description="صفحه‌های تحریریهٔ تکمیلی مثل راهنمای نگهداری و جدول سایز، در مسیر /pages/[slug] نمایش داده می‌شوند."
        actions={
          <Link href="/admin/content?new=1" className="admin-btn admin-btn-primary">
            <Plus className="size-3.5" /> صفحهٔ جدید
          </Link>
        }
      />
      <Flash saved={params.saved} error={params.error} />

      {showForm ? (
        <Section title={editing ? `ویرایش — ${editing.title}` : "صفحهٔ محتوای جدید"}>
          <form action={saveCmsPage} className="space-y-4">
            <input type="hidden" name="id" value={editing?.id ?? ""} />
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="admin-label">عنوان</label>
                <input name="title" defaultValue={editing?.title ?? ""} className="admin-input" required />
              </div>
              <div>
                <label className="admin-label">شناسه (slug)</label>
                <input name="slug" defaultValue={editing?.slug ?? ""} className="admin-input" placeholder="care-guide" required dir="ltr" />
              </div>
              <div>
                <label className="admin-label">وضعیت</label>
                <select name="status" defaultValue={editing?.status ?? "DRAFT"} className="admin-input">
                  <option value="DRAFT">پیش‌نویس — پنهان</option>
                  <option value="PUBLISHED">منتشرشده</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className="admin-label">زیرعنوان</label>
                <input name="subtitle" defaultValue={editing?.subtitle ?? ""} className="admin-input" />
              </div>
            </div>

            <MediaField
              name="heroImageUrl"
              label="تصویر اصلی (اختیاری)"
              defaultValue={editing?.heroImageUrl ?? ""}
              assets={assets}
            />

            <div>
              <label className="admin-label">محتوا</label>
              <textarea name="content" defaultValue={editing?.content ?? ""} rows={12} className="admin-input font-mono text-[0.75rem]" />
              <p className="mt-1 text-[0.68rem] text-[#9a9b94]">
                متن ساده. برای ساخت عنوان، خط را با «## » شروع کنید؛ پاراگراف‌ها را با خط خالی جدا کنید.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="admin-label">عنوان سئو</label>
                <input name="seoTitle" defaultValue={editing?.seoTitle ?? ""} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">توضیحات سئو</label>
                <input name="seoDescription" defaultValue={editing?.seoDescription ?? ""} className="admin-input" />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[#eee9df] pt-3">
              <Link href="/admin/content" className="admin-btn admin-btn-ghost">
                انصراف
              </Link>
              <button type="submit" className="admin-btn admin-btn-primary">
                ذخیرهٔ صفحه
              </button>
            </div>
          </form>
        </Section>
      ) : null}

      <Section title="صفحه‌ها" description={`${pages.length} صفحهٔ تحریریه`}>
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>صفحه</th>
                <th>شناسه</th>
                <th>وضعیت</th>
                <th className="hidden sm:table-cell">آخرین به‌روزرسانی</th>
                <th className="text-end">اقدام‌ها</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((page) => (
                <tr key={page.id}>
                  <td>{page.title}</td>
                  <td className="text-[#8a8b84]" dir="ltr">/pages/{page.slug}</td>
                  <td>
                    <Badge tone={page.status === "PUBLISHED" ? "success" : "neutral"}>{statusLabels[page.status] ?? page.status}</Badge>
                  </td>
                  <td className="hidden text-[#8a8b84] sm:table-cell">{formatDate(page.updatedAt)}</td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      {page.status === "PUBLISHED" ? <ViewLink href={`/pages/${page.slug}`}>مشاهده</ViewLink> : null}
                      <Link href={`/admin/content?edit=${page.id}`} className="admin-btn admin-btn-ghost">
                        ویرایش
                      </Link>
                      <form action={deleteCmsPage}>
                        <input type="hidden" name="id" value={page.id} />
                        <button type="submit" className="admin-btn admin-btn-danger px-2" aria-label="حذف صفحه">
                          <Trash2 className="size-3.5" />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pages.length === 0 ? <p className="py-6 text-center text-[0.8rem] text-[#8a8b84]">هنوز صفحهٔ محتوایی ساخته نشده است.</p> : null}
        </div>
      </Section>
    </div>
  );
}
