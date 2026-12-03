import { getSiteSettings } from "@/lib/settings";
import { saveGeneralSettings } from "@/server/actions/admin-content";
import { AdminPageHeader, Flash, Section } from "@/components/admin/ui";

type SearchParams = Promise<{ saved?: string; error?: string }>;

export default async function AdminSettingsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const settings = await getSiteSettings();

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="سیستم"
        title="تنظیمات عمومی"
        description="مشخصات برند، مسیرهای تماس، قواعد ارسال و فرادادهٔ پیش‌فرض جست‌وجو."
      />
      <Flash saved={params.saved} error={params.error} />

      <div className="admin-card border-s-2 border-s-[#b08a3e] p-3 text-[0.78rem] leading-7 text-[#6f726b]">
        <p className="text-[#3f423d]">مقادیر نمونه</p>
        <p className="mt-0.5">
          نشانی، تلفن، ایمیل، شبکهٔ اجتماعی و وعده‌های ارسال فعلی، نمونه هستند و تأیید نشده‌اند. پیش از
          انتشار عمومی آن‌ها را با اطلاعات واقعی کسب‌وکار جایگزین کنید.
        </p>
      </div>

      <form action={saveGeneralSettings} className="space-y-4">
        <Section title="برند" description="در سرصفحه، پابرگ و فراداده نمایش داده می‌شود.">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="admin-label">نام برند</label>
              <input name="brandName" defaultValue={settings.brandName} className="admin-input" />
            </div>
            <div>
              <label className="admin-label">شعار</label>
              <input name="tagline" defaultValue={settings.tagline} className="admin-input" />
            </div>
            <div className="sm:col-span-2">
              <label className="admin-label">یادداشت پابرگ</label>
              <input name="footerNote" defaultValue={settings.footerNote} className="admin-input" />
            </div>
            <div>
              <label className="admin-label">نشانی اینستاگرام</label>
              <input name="instagram" defaultValue={settings.instagram} className="admin-input" dir="ltr" />
            </div>
            <div>
              <label className="admin-label">نشانی آتلیه</label>
              <input name="address" defaultValue={settings.address} className="admin-input" />
            </div>
          </div>
        </Section>

        <Section title="مسیرهای تماس" description="هر صندوق ورودی توسط فرم و پیوندهای مرتبط در پابرگ استفاده می‌شود.">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="admin-label">ایمیل عمومی</label>
              <input name="contactEmail" type="email" defaultValue={settings.contactEmail} className="admin-input" dir="ltr" />
            </div>
            <div>
              <label className="admin-label">تلفن</label>
              <input name="contactPhone" defaultValue={settings.contactPhone} className="admin-input" dir="ltr" />
            </div>
            <div>
              <label className="admin-label">ایمیل تولید</label>
              <input name="manufacturingEmail" type="email" defaultValue={settings.manufacturingEmail} className="admin-input" dir="ltr" />
            </div>
            <div>
              <label className="admin-label">ایمیل عمده‌فروشی</label>
              <input name="wholesaleEmail" type="email" defaultValue={settings.wholesaleEmail} className="admin-input" dir="ltr" />
            </div>
          </div>
        </Section>

        <Section title="اعلان و ارسال" description="مبالغ به تومان ذخیره می‌شوند.">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="admin-label">متن اعلان</label>
              <input name="announcement" defaultValue={settings.announcement} className="admin-input" />
              <label className="mt-2 flex items-center gap-2 text-[0.8rem]">
                <input
                  type="checkbox"
                  name="announcementEnabled"
                  defaultChecked={settings.announcementEnabled}
                  className="size-4 accent-[#202321]"
                />
                نمایش اعلان (بنر فعال ANNOUNCEMENT بر این متن اولویت دارد)
              </label>
            </div>
            <div>
              <label className="admin-label">آستانهٔ ارسال رایگان (تومان)</label>
              <input name="freeShippingThresholdToman" type="number" min={0} defaultValue={settings.freeShippingThresholdToman} className="admin-input" />
            </div>
            <div>
              <label className="admin-label">نرخ ثابت ارسال (تومان)</label>
              <input name="shippingFlatRateToman" type="number" min={0} defaultValue={settings.shippingFlatRateToman} className="admin-input" />
            </div>
            <div>
              <label className="admin-label">کد واحد پول</label>
              <input name="currency" defaultValue={settings.currency} className="admin-input" maxLength={3} dir="ltr" />
            </div>
          </div>
        </Section>

        <Section title="فرادادهٔ جست‌وجو" description="پیش‌فرض صفحه‌هایی که تنظیم سئوی خود را ندارند.">
          <div className="space-y-3">
            <div>
              <label className="admin-label">عنوان پیش‌فرض</label>
              <input name="seoTitle" defaultValue={settings.seoTitle} className="admin-input" />
            </div>
            <div>
              <label className="admin-label">توضیحات پیش‌فرض</label>
              <textarea name="seoDescription" defaultValue={settings.seoDescription} rows={3} className="admin-input" />
            </div>
          </div>
        </Section>

        <Section title="محیط اجرا" description="اعتبارنامه‌ها از طریق متغیرهای محیطی مدیریت می‌شوند، هرگز در پنل.">
          <dl className="grid gap-3 text-[0.78rem] sm:grid-cols-2">
            <div>
              <dt className="text-[#8a8b84]">پایگاه داده</dt>
              <dd>Prisma · {process.env.DATABASE_URL?.startsWith("file:") ? "SQLite (محلی)" : "پیکربندی‌شده"}</dd>
            </div>
            <div>
              <dt className="text-[#8a8b84]">امضای نشست</dt>
              <dd>{process.env.AUTH_SECRET ? "AUTH_SECRET تنظیم شده است" : "نبود — AUTH_SECRET را تنظیم کنید"}</dd>
            </div>
            <div>
              <dt className="text-[#8a8b84]">ذخیره‌سازی رسانه</dt>
              <dd>فایل‌سیستم محلی · /public/media/uploads</dd>
            </div>
            <div>
              <dt className="text-[#8a8b84]">درگاه پرداخت</dt>
              <dd>در این نسخه متصل نیست</dd>
            </div>
          </dl>
        </Section>

        <div className="sticky bottom-0 flex justify-end border-t border-[#e5e0d6] bg-[#f6f4ef]/95 py-3 backdrop-blur">
          <button type="submit" className="admin-btn admin-btn-primary">
            ذخیرهٔ تنظیمات
          </button>
        </div>
      </form>
    </div>
  );
}
