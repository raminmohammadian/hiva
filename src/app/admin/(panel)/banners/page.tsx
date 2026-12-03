import { Pencil, Plus, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { deleteBanner, saveBanner, toggleBanner } from "@/server/actions/admin-content";
import { AdminPageHeader, Badge, Flash, Section } from "@/components/admin/ui";
import { MediaField } from "@/components/admin/media-field";
import { formatDate } from "@/lib/utils";

const locations = [
  { value: "HOMEPAGE_HERO", label: "صفحهٔ اصلی — هیرو" },
  { value: "HOMEPAGE_PROMO", label: "صفحهٔ اصلی — نوار کمپین" },
  { value: "SHOP", label: "سرصفحهٔ فروشگاه" },
  { value: "COLLECTIONS", label: "سرصفحهٔ مجموعه‌ها" },
  { value: "ANNOUNCEMENT", label: "نوار اعلان" },
];

type SearchParams = Promise<{ saved?: string; error?: string; edit?: string; new?: string }>;

export default async function AdminBannersPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [banners, assets] = await Promise.all([
    db.banner.findMany({ orderBy: [{ location: "asc" }, { sortOrder: "asc" }] }),
    db.asset.findMany({ orderBy: { createdAt: "desc" }, take: 100, select: { id: true, url: true, alt: true, folder: true } }),
  ]);

  const editing = params.new ? null : banners.find((banner) => banner.id === params.edit) ?? null;
  const showForm = Boolean(params.new || editing);

  const toInputDate = (date: Date | null) => (date ? new Date(date).toISOString().slice(0, 16) : "");

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="فروشگاه"
        title="بنرها و کمپین‌ها"
        description="تصویر هیرو، نوارهای کمپین و سرصفحه‌ها را کنترل کنید؛ شامل نقطهٔ کانونی، مقیاس و زمان‌بندی."
        actions={
          <a href="/admin/banners?new=1" className="admin-btn admin-btn-primary">
            <Plus className="size-3.5" /> بنر جدید
          </a>
        }
      />
      <Flash saved={params.saved} error={params.error} />

      {showForm ? (
        <Section
          title={editing ? `ویرایش — ${editing.name}` : "بنر جدید"}
          description="تصاویر واکنش‌گرا سرو می‌شوند؛ برای ترکیب‌بندی موبایل، نسخهٔ برش موبایل را هم بدهید."
        >
          <form action={saveBanner} className="space-y-4">
            <input type="hidden" name="id" value={editing?.id ?? ""} />
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="admin-label">نام داخلی</label>
                <input name="name" defaultValue={editing?.name ?? ""} className="admin-input" required />
              </div>
              <div>
                <label className="admin-label">محل نمایش</label>
                <select name="location" defaultValue={editing?.location ?? "HOMEPAGE_HERO"} className="admin-input">
                  {locations.map((location) => (
                    <option key={location.value} value={location.value}>
                      {location.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="admin-label">ترتیب نمایش</label>
                <input name="sortOrder" type="number" defaultValue={editing?.sortOrder ?? 0} className="admin-input" />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="admin-label">متن کوتاه بالای عنوان</label>
                <input name="kicker" defaultValue={editing?.kicker ?? ""} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">عنوان</label>
                <input name="title" defaultValue={editing?.title ?? ""} className="admin-input" required />
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label">زیرعنوان</label>
                <textarea name="subtitle" defaultValue={editing?.subtitle ?? ""} rows={2} className="admin-input" />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label className="admin-label">متن دکمهٔ اصلی</label>
                <input name="ctaLabel" defaultValue={editing?.ctaLabel ?? ""} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">پیوند دکمهٔ اصلی</label>
                <input name="ctaHref" defaultValue={editing?.ctaHref ?? ""} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">متن دکمهٔ دوم</label>
                <input name="secondaryLabel" defaultValue={editing?.secondaryLabel ?? ""} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">پیوند دکمهٔ دوم</label>
                <input name="secondaryHref" defaultValue={editing?.secondaryHref ?? ""} className="admin-input" />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <MediaField name="imageUrl" label="تصویر دسکتاپ" defaultValue={editing?.imageUrl ?? ""} assets={assets} required />
              <MediaField name="mobileImageUrl" label="تصویر موبایل" defaultValue={editing?.mobileImageUrl ?? ""} assets={assets} hint="در صورت خالی بودن، تصویر دسکتاپ استفاده می‌شود." />
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div>
                <label className="admin-label">کانون افقی (٪)</label>
                <input name="focalX" type="number" min={0} max={100} defaultValue={editing?.focalX ?? 50} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">کانون عمودی (٪)</label>
                <input name="focalY" type="number" min={0} max={100} defaultValue={editing?.focalY ?? 50} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">مقیاس (٪)</label>
                <input name="scale" type="number" min={100} max={160} defaultValue={editing?.scale ?? 100} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">لایهٔ تیره (٪)</label>
                <input name="overlay" type="number" min={0} max={80} defaultValue={editing?.overlay ?? 30} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">ارتفاع</label>
                <select name="height" defaultValue={editing?.height ?? "large"} className="admin-input">
                  <option value="compact">فشرده</option>
                  <option value="medium">متوسط</option>
                  <option value="large">بزرگ</option>
                  <option value="full">تمام‌صفحه</option>
                </select>
              </div>
              <div>
                <label className="admin-label">چیدمان متن</label>
                <select name="textAlign" defaultValue={editing?.textAlign ?? "left"} className="admin-input">
                  <option value="left">راست</option>
                  <option value="center">وسط</option>
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="admin-label">شروع (اختیاری)</label>
                <input name="startsAt" type="datetime-local" defaultValue={toInputDate(editing?.startsAt ?? null)} className="admin-input" dir="ltr" />
              </div>
              <div>
                <label className="admin-label">پایان (اختیاری)</label>
                <input name="endsAt" type="datetime-local" defaultValue={toInputDate(editing?.endsAt ?? null)} className="admin-input" dir="ltr" />
              </div>
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-2 text-[0.8rem]">
                  <input type="checkbox" name="isActive" defaultChecked={editing ? editing.isActive : true} className="size-4 accent-[#202321]" />
                  فعال در سایت
                </label>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[#eee9df] pt-3">
              <a href="/admin/banners" className="admin-btn admin-btn-ghost">
                انصراف
              </a>
              <button type="submit" className="admin-btn admin-btn-primary">
                {editing ? "ذخیرهٔ بنر" : "ایجاد بنر"}
              </button>
            </div>
          </form>
        </Section>
      ) : null}

      <Section title="همهٔ بنرها" description={`${banners.length} رکورد بنر`}>
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>بنر</th>
                <th>محل</th>
                <th className="hidden md:table-cell">زمان‌بندی</th>
                <th>وضعیت</th>
                <th className="text-end">اقدام‌ها</th>
              </tr>
            </thead>
            <tbody>
              {banners.map((banner) => (
                <tr key={banner.id}>
                  <td>
                    <p className="text-[0.82rem]">{banner.name}</p>
                    <p className="max-w-[16rem] truncate text-[0.68rem] text-[#8a8b84]">{banner.title}</p>
                  </td>
                  <td className="text-[0.72rem] text-[#6f726b]">
                    {locations.find((location) => location.value === banner.location)?.label ?? banner.location}
                  </td>
                  <td className="hidden text-[0.72rem] text-[#8a8b84] md:table-cell">
                    {banner.startsAt || banner.endsAt
                      ? `${banner.startsAt ? formatDate(banner.startsAt) : "—"} → ${banner.endsAt ? formatDate(banner.endsAt) : "—"}`
                      : "همیشه"}
                  </td>
                  <td>
                    <Badge tone={banner.isActive ? "success" : "neutral"}>{banner.isActive ? "فعال" : "پنهان"}</Badge>
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <a href={`/admin/banners?edit=${banner.id}`} className="admin-btn admin-btn-ghost px-2" aria-label="ویرایش بنر">
                        <Pencil className="size-3.5" />
                      </a>
                      <form action={toggleBanner}>
                        <input type="hidden" name="id" value={banner.id} />
                        <button type="submit" className="admin-btn admin-btn-ghost">
                          {banner.isActive ? "پنهان کردن" : "نمایش"}
                        </button>
                      </form>
                      <form action={deleteBanner}>
                        <input type="hidden" name="id" value={banner.id} />
                        <button type="submit" className="admin-btn admin-btn-danger px-2" aria-label="حذف بنر">
                          <Trash2 className="size-3.5" />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {banners.length === 0 ? <p className="py-6 text-center text-[0.8rem] text-[#8a8b84]">هنوز بنری ساخته نشده است.</p> : null}
        </div>
      </Section>
    </div>
  );
}
