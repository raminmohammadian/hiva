import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical } from "lucide-react";
import { db } from "@/lib/db";
import { moveHomeSection, toggleHomeSection, updateHomeSection } from "@/server/actions/admin-content";
import { AdminPageHeader, Badge, Flash, ViewLink } from "@/components/admin/ui";
import { MediaField } from "@/components/admin/media-field";
import { jsonParse } from "@/lib/utils";

const sectionLabels: Record<string, string> = {
  hero: "کمپین اصلی",
  "brand-story": "داستان برند",
  signature: "مجموعهٔ ویژه",
  craftsmanship: "هنر ساخت",
  campaign: "نوار کمپین",
  editorial: "تحریریه",
  manufacturing: "تولید",
  "shop-entry": "ورود به فروشگاه",
};

type SearchParams = Promise<{ saved?: string; error?: string }>;

export default async function AdminHomepagePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [sections, assets] = await Promise.all([
    db.homeSection.findMany({ orderBy: { sortOrder: "asc" } }),
    db.asset.findMany({ orderBy: { createdAt: "desc" }, take: 100, select: { id: true, url: true, alt: true, folder: true } }),
  ]);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="فروشگاه"
        title="بخش‌های صفحهٔ اصلی"
        description="ترتیب، نمایش و محتوای هر بلوک صفحهٔ اصلی را تغییر دهید. تغییرات بلافاصله اعمال می‌شوند."
        actions={<ViewLink href="/">دیدن صفحهٔ اصلی</ViewLink>}
      />
      <Flash saved={params.saved} error={params.error} />

      <div className="admin-card border-s-2 border-s-[#b08a3e] p-3 text-[0.78rem] leading-7 text-[#6f726b]">
        <p className="text-[#3f423d]">محتوای نمونه</p>
        <p className="mt-0.5">
          ظرفیت تولید، حداقل سفارش، شرایط ارسال و اصلاح، و جزئیات پارچه در داده‌های اولیه نمونه هستند؛
          پیش از استفادهٔ عمومی آن‌ها را با اطلاعات واقعی آتلیه جایگزین کنید.
        </p>
      </div>

      <div className="admin-card">
        <div className="border-b border-[#eee9df] px-4 py-3">
          <p className="text-[0.85rem]">ترتیب بخش‌ها</p>
          <p className="mt-0.5 text-[0.72rem] text-[#8a8b84]">بخش‌های پنهان ذخیره می‌شوند اما در صفحهٔ زنده نمایش داده نمی‌شوند.</p>
        </div>
        <ul className="divide-y divide-[#f0ece3]">
          {sections.map((section) => (
            <li key={section.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-3">
                <GripVertical className="size-4 text-[#c5c1b6]" />
                <span className="text-[0.62rem] text-[#9a9b94]">{String(section.sortOrder).padStart(2, "0")}</span>
                <div>
                  <p className="text-[0.85rem]">{sectionLabels[section.type] ?? section.type}</p>
                  <p className="max-w-[26rem] truncate text-[0.7rem] text-[#8a8b84]">{section.title ?? "—"}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <Badge tone={section.isEnabled ? "success" : "neutral"}>
                  {section.isEnabled ? "نمایش" : "پنهان"}
                </Badge>
                <form action={moveHomeSection}>
                  <input type="hidden" name="id" value={section.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button type="submit" className="admin-btn admin-btn-ghost px-2" aria-label="انتقال به بالا">
                    <ArrowUp className="size-3.5" />
                  </button>
                </form>
                <form action={moveHomeSection}>
                  <input type="hidden" name="id" value={section.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button type="submit" className="admin-btn admin-btn-ghost px-2" aria-label="انتقال به پایین">
                    <ArrowDown className="size-3.5" />
                  </button>
                </form>
                <form action={toggleHomeSection}>
                  <input type="hidden" name="id" value={section.id} />
                  <button type="submit" className="admin-btn admin-btn-ghost">
                    {section.isEnabled ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                    {section.isEnabled ? "پنهان کردن" : "نمایش"}
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-4">
        {sections.map((section) => {
          const settings = jsonParse<Record<string, unknown>>(section.settings, {});
          return (
            <details key={section.id} className="admin-card group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="text-[0.7rem] text-[#8a8b84]">
                    {sectionLabels[section.type] ?? section.type}
                  </span>
                  <span className="text-[0.85rem]">{section.title ?? "بخش بدون عنوان"}</span>
                </div>
                <span className="text-[0.7rem] text-[#8a8b84] group-open:hidden">ویرایش محتوا</span>
                <span className="hidden text-[0.7rem] text-[#8a8b84] group-open:inline">بستن</span>
              </summary>

              <form action={updateHomeSection} className="space-y-4 border-t border-[#eee9df] p-4">
                <input type="hidden" name="id" value={section.id} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="admin-label">متن بالای عنوان</label>
                    <input name="eyebrow" defaultValue={section.eyebrow ?? ""} className="admin-input" />
                  </div>
                  <div>
                    <label className="admin-label">عنوان</label>
                    <input name="title" defaultValue={section.title ?? ""} className="admin-input" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="admin-label">زیرعنوان / متن معرفی</label>
                    <input name="subtitle" defaultValue={section.subtitle ?? ""} className="admin-input" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="admin-label">
                      متن اصلی / فهرست جزئیات{" "}
                      <span className="text-[#9a9b94]">
                        — خط خالی برای پاراگراف تازه؛ خط‌های «عنوان | توضیح» به‌صورت فهرست نمایش داده می‌شوند
                      </span>
                    </label>
                    <textarea name="body" defaultValue={section.body ?? ""} rows={5} className="admin-input font-mono text-[0.75rem]" />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <MediaField
                    name="imageUrl"
                    label="تصویر"
                    defaultValue={section.imageUrl ?? ""}
                    assets={assets}
                    hint="تصویر اصلی از بنر HOMEPAGE_HERO می‌آید."
                  />
                  <MediaField name="mobileImageUrl" label="تصویر موبایل (اختیاری)" defaultValue={section.mobileImageUrl ?? ""} assets={assets} />
                </div>

                <div className="grid gap-3 sm:grid-cols-4">
                  <div>
                    <label className="admin-label">متن دکمهٔ اصلی</label>
                    <input name="ctaLabel" defaultValue={section.ctaLabel ?? ""} className="admin-input" />
                  </div>
                  <div>
                    <label className="admin-label">پیوند دکمهٔ اصلی</label>
                    <input name="ctaHref" defaultValue={section.ctaHref ?? ""} className="admin-input" />
                  </div>
                  <div>
                    <label className="admin-label">متن دکمهٔ دوم</label>
                    <input name="secondaryLabel" defaultValue={section.secondaryLabel ?? ""} className="admin-input" />
                  </div>
                  <div>
                    <label className="admin-label">پیوند دکمهٔ دوم</label>
                    <input name="secondaryHref" defaultValue={section.secondaryHref ?? ""} className="admin-input" />
                  </div>
                </div>

                <div>
                  <label className="admin-label">تنظیمات پیشرفته (JSON)</label>
                  <textarea
                    name="settings"
                    defaultValue={JSON.stringify(settings, null, 2)}
                    rows={4}
                    className="admin-input font-mono text-[0.72rem]"
                    dir="ltr"
                  />
                  <p className="mt-1 text-[0.68rem] text-[#9a9b94]">
                    کلیدهای پشتیبانی‌شده: layout («image-left» / «image-right»)، productLimit، attribution،
                    capacity، minimums.
                  </p>
                </div>

                <div className="flex justify-end">
                  <button type="submit" className="admin-btn admin-btn-primary">
                    ذخیرهٔ بخش
                  </button>
                </div>
              </form>
            </details>
          );
        })}
      </div>
    </div>
  );
}
