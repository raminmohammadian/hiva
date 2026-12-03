import { getThemeRecord } from "@/lib/settings";
import { saveThemeDraft } from "@/server/actions/admin-content";
import { fontOptions } from "@/lib/theme";
import { AdminPageHeader, Flash, Section } from "@/components/admin/ui";
import { ThemeHiddenFields, ThemeStatusPanel } from "@/components/admin/theme-controls";

type SearchParams = Promise<{ saved?: string; error?: string }>;

export default async function AdminTypographyPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const record = await getThemeRecord();
  const theme = record.draft;
  const type = theme.typography;

  const fontFamily =
    type.headingFamily === "inter"
      ? "var(--font-inter), sans-serif"
      : type.headingFamily === "cormorant"
        ? "var(--font-cormorant), serif"
        : "var(--font-instrument), serif";

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="فروشگاه"
        title="تایپوگرافی"
        description="نظام نوشتاری کل سایت: خانوادهٔ عنوان و متن، مقیاس، وزن و ریتم."
      />
      <Flash saved={params.saved} error={params.error} />
      <ThemeStatusPanel
        hasUnpublishedChanges={record.hasUnpublishedChanges}
        publishedAt={record.publishedAt}
        returnTo="/admin/typography"
      />

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <form action={saveThemeDraft} className="space-y-4">
          <ThemeHiddenFields theme={theme} include="colors" returnTo="/admin/typography" />

          <Section title="خانواده‌های فونت" description="فونت‌ها میزبانی محلی دارند و یک‌بار برای کل سایت بارگذاری می‌شوند.">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="admin-label">فونت عنوان</label>
                <select name="headingFamily" defaultValue={type.headingFamily} className="admin-input">
                  {fontOptions.heading.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="admin-label">فونت متن</label>
                <select name="bodyFamily" defaultValue={type.bodyFamily} className="admin-input">
                  {fontOptions.body.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="admin-label">فونت فارسی</label>
                <select name="persianFamily" defaultValue={type.persianFamily} className="admin-input">
                  {fontOptions.persian.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[0.66rem] text-[#9a9b94]">برای متن فارسی از طریق [lang=&quot;fa&quot;] اعمال می‌شود.</p>
              </div>
            </div>
          </Section>

          <Section title="مقیاس" description="بیشترین اندازه‌ها در دسکتاپ؛ اندازه‌ها در صفحه‌های کوچک‌تر نرم کوچک می‌شوند.">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="admin-label">اندازهٔ متن پایه (پیکسل)</label>
                <input type="number" name="baseSize" min={13} max={20} defaultValue={type.baseSize} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">اندازهٔ H1 (پیکسل)</label>
                <input type="number" name="h1Size" min={40} max={160} defaultValue={type.h1Size} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">اندازهٔ H2 (پیکسل)</label>
                <input type="number" name="h2Size" min={28} max={110} defaultValue={type.h2Size} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">اندازهٔ H3 (پیکسل)</label>
                <input type="number" name="h3Size" min={20} max={60} defaultValue={type.h3Size} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">وزن عنوان</label>
                <select name="headingWeight" defaultValue={String(type.headingWeight)} className="admin-input">
                  <option value="300">نازک (۳۰۰)</option>
                  <option value="400">معمولی (۴۰۰)</option>
                  <option value="500">متوسط (۵۰۰)</option>
                  <option value="600">نیمه‌ضخیم (۶۰۰)</option>
                </select>
              </div>
              <div>
                <label className="admin-label">وزن متن</label>
                <select name="bodyWeight" defaultValue={String(type.bodyWeight)} className="admin-input">
                  <option value="300">نازک (۳۰۰)</option>
                  <option value="400">معمولی (۴۰۰)</option>
                  <option value="500">متوسط (۵۰۰)</option>
                  <option value="600">نیمه‌ضخیم (۶۰۰)</option>
                </select>
              </div>
            </div>
          </Section>

          <Section title="ریتم" description="ارتفاع خط و فاصلهٔ حروف.">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="admin-label">ارتفاع خط عنوان</label>
                <input type="number" name="headingLineHeight" min={0.8} max={1.4} step={0.01} defaultValue={type.headingLineHeight} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">ارتفاع خط متن</label>
                <input type="number" name="bodyLineHeight" min={1.3} max={2.1} step={0.05} defaultValue={type.bodyLineHeight} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">فاصلهٔ حروف عنوان (×0.01em)</label>
                <input type="number" name="headingTracking" min={-6} max={6} step={1} defaultValue={type.headingTracking} className="admin-input" />
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button type="submit" className="admin-btn admin-btn-primary">
                ذخیرهٔ پیش‌نویس
              </button>
            </div>
          </Section>
        </form>

        <Section title="نمونه" description="تایپوگرافی پیش‌نویس روی بلوک‌های واقعی محتوا.">
          <div className="space-y-5 border border-[#eee9df] p-4" style={{ background: theme.colors.background }} dir="rtl">
            <div>
              <p className="text-[0.62rem]" style={{ color: theme.colors.sage }}>
                نمایش / H1
              </p>
              <p
                className="mt-1 leading-[0.98]"
                style={{
                  fontFamily,
                  color: theme.colors.ink,
                  fontSize: `${Math.min(type.h1Size, 64)}px`,
                  fontWeight: type.headingWeight,
                  letterSpacing: `${type.headingTracking / 100}em`,
                  lineHeight: type.headingLineHeight,
                }}
              >
                آرام ساخته می‌شود.
              </p>
            </div>
            <div>
              <p className="text-[0.62rem]" style={{ color: theme.colors.sage }}>
                H2
              </p>
              <p
                style={{
                  fontFamily,
                  color: theme.colors.ink,
                  fontSize: `${Math.min(type.h2Size, 40)}px`,
                  fontWeight: type.headingWeight,
                  letterSpacing: `${type.headingTracking / 100}em`,
                  lineHeight: type.headingLineHeight,
                }}
              >
                مجموعهٔ آتلیه
              </p>
            </div>
            <div>
              <p className="text-[0.62rem]" style={{ color: theme.colors.sage }}>
                متن
              </p>
              <p
                lang="fa"
                dir="rtl"
                className="text-right"
                style={{
                  fontFamily: type.persianFamily === "vazirmatn" ? "var(--font-vazir), sans-serif" : "var(--font-inter), sans-serif",
                  fontSize: `${type.baseSize}px`,
                  fontWeight: type.bodyWeight,
                  lineHeight: type.bodyLineHeight,
                  color: theme.colors.muted,
                }}
              >
                پیراهن خوب، آرام ساخته می‌شود. هر قطعه زیر یک سقف طراحی، برش، دوخته، تکمیل و اتو می‌شود.
              </p>
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
}
