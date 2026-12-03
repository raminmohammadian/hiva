import { getThemeRecord } from "@/lib/settings";
import { saveThemeDraft } from "@/server/actions/admin-content";
import { AdminPageHeader, Flash, Section } from "@/components/admin/ui";
import { ThemeHiddenFields, ThemeStatusPanel } from "@/components/admin/theme-controls";
import { ColorField } from "@/components/admin/color-field";
import { productRatios } from "@/lib/theme";

const colorFields = [
  { key: "color_ink", label: "متن اصلی (جوهری)" },
  { key: "color_background", label: "پس‌زمینهٔ صفحه" },
  { key: "color_surface", label: "سطوح و پنل‌ها" },
  { key: "color_sage", label: "رنگ مکمل — مریم‌گلی" },
  { key: "color_taupe", label: "رنگ مکمل — خاکی" },
  { key: "color_muted", label: "متن کم‌رنگ" },
  { key: "color_line", label: "خطوط و حاشیه‌ها" },
  { key: "color_accent", label: "پس‌زمینهٔ دکمه" },
  { key: "color_onAccent", label: "متن دکمه" },
] as const;

type SearchParams = Promise<{ saved?: string; error?: string }>;

export default async function AdminAppearancePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const record = await getThemeRecord();
  const theme = record.draft;

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="فروشگاه"
        title="ظاهر و پوسته"
        description="مجموعه‌ای کنترل‌شده از توکن‌های طراحی. پیش‌نویس را ذخیره کنید، در سایت پیش‌نمایش بگیرید و بعد منتشر کنید."
      />
      <Flash saved={params.saved} error={params.error} />
      <ThemeStatusPanel
        hasUnpublishedChanges={record.hasUnpublishedChanges}
        publishedAt={record.publishedAt}
        returnTo="/admin/appearance"
      />

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <form action={saveThemeDraft} className="space-y-4">
          <ThemeHiddenFields theme={theme} include="typography" returnTo="/admin/appearance" />

          <Section title="پالت رنگ" description="رنگ متن، سطح و رنگ‌های مکمل در کل سایت.">
            <div className="grid gap-3 sm:grid-cols-2">
              {colorFields.map((field) => {
                const key = field.key.replace("color_", "") as keyof typeof theme.colors;
                return (
                  <ColorField key={field.key} name={field.key} label={field.label} defaultValue={theme.colors[key]} />
                );
              })}
            </div>
            <p className="mt-3 text-[0.68rem] text-[#9a9b94]">
              از انتخابگر استفاده کنید یا کد رنگ را تایپ کنید. مقدار نامعتبر، آخرین رنگ معتبر را نگه می‌دارد.
            </p>
          </Section>

          <Section title="چیدمان و کنترل‌ها" description="مقیاس فاصله، گردی گوشه‌ها و نسبت تصویر محصول.">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="admin-label">گردی گوشه‌ها (پیکسل)</label>
                <input type="number" name="radius" min={0} max={24} defaultValue={theme.layout.radius} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">فاصلهٔ بخش‌ها (پیکسل)</label>
                <input type="number" name="sectionSpacing" min={48} max={200} step={4} defaultValue={theme.layout.sectionSpacing} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">عرض محتوا (پیکسل)</label>
                <input type="number" name="containerWidth" min={1080} max={1760} step={20} defaultValue={theme.layout.containerWidth} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">سبک دکمه</label>
                <select name="buttonStyle" defaultValue={theme.layout.buttonStyle} className="admin-input">
                  <option value="solid">توپر</option>
                  <option value="outline">دور خط</option>
                  <option value="understated">متن با خط نازک</option>
                </select>
                <p className="mt-1 text-[0.66rem] text-[#9a9b94]">برای مرحلهٔ بعدی بهبود ذخیره می‌شود؛ دکمه‌ها فعلاً به‌صورت توپر/دور خط نمایش داده می‌شوند.</p>
              </div>
              <div>
                <label className="admin-label">نسبت تصویر محصول</label>
                <select name="productImageRatio" defaultValue={theme.layout.productImageRatio} className="admin-input">
                  {Object.keys(productRatios).map((ratio) => (
                    <option key={ratio} value={ratio}>
                      {ratio === "portrait" ? "عمودی (۴:۵)" : ratio === "square" ? "مربع (۱:۱)" : "بلند (۳:۴)"}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button type="submit" className="admin-btn admin-btn-primary">
                ذخیرهٔ پیش‌نویس
              </button>
            </div>
          </Section>
        </form>

        <div className="space-y-4">
          <Section title="پیش‌نمایش" description="توکن‌های پیش‌نویس روی اجزای نمونه.">
            <div style={{ background: theme.colors.background }} className="p-1">
              <div className="border border-[#ddd7cb] p-4">
                <p className="text-[0.62rem]" style={{ color: theme.colors.sage }}>
                  پیش‌نمایش پیش‌نویس
                </p>
                <p
                  className="mt-2 text-2xl leading-none"
                  style={{
                    color: theme.colors.ink,
                    fontFamily:
                      theme.typography.headingFamily === "inter"
                        ? "var(--font-inter), sans-serif"
                        : theme.typography.headingFamily === "cormorant"
                          ? "var(--font-cormorant), serif"
                          : "var(--font-instrument), serif",
                  }}
                >
                  آرام ساخته می‌شود.
                  <br />
                  سال‌ها پوشیده می‌شود.
                </p>
                <p className="mt-2 text-[0.78rem]" style={{ color: theme.colors.muted }}>
                  متن بدنه با تنظیمات تایپوگرافی انتخاب‌شده.
                </p>
                <div className="mt-3 flex gap-2">
                  <span
                    className="px-3 py-1.5 text-[0.66rem]"
                    style={{
                      background: theme.colors.accent,
                      color: theme.colors.onAccent,
                      borderRadius: theme.layout.radius,
                    }}
                  >
                    اصلی
                  </span>
                  <span
                    className="border px-3 py-1.5 text-[0.66rem]"
                    style={{
                      borderColor: theme.colors.ink,
                      color: theme.colors.ink,
                      borderRadius: theme.layout.radius,
                    }}
                  >
                    دوم
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-5 gap-1">
                  {[theme.colors.ink, theme.colors.sage, theme.colors.taupe, theme.colors.line, theme.colors.surface].map(
                    (color) => (
                      <span key={color} className="h-6 border border-black/5" style={{ background: color }} />
                    ),
                  )}
                </div>
              </div>
            </div>
          </Section>

          <Section title="انتشار چگونه کار می‌کند" description="ویرایش‌ها تا پیش از انتشار امن هستند.">
            <ul className="space-y-2 text-[0.75rem] leading-7 text-[#6f726b]">
              <li>· «ذخیرهٔ پیش‌نویس» تغییرات را بدون دست زدن به سایت ذخیره می‌کند.</li>
              <li>· «پیش‌نمایش پیش‌نویس در سایت» پیش‌نویس را فقط در مرورگر واردشدهٔ شما نشان می‌دهد.</li>
              <li>· «انتشار تغییرات» پیش‌نویس را برای همهٔ بازدیدکنندگان اعمال می‌کند.</li>
              <li>· «دور ریختن پیش‌نویس» آخرین پیکربندی منتشرشده را بازمی‌گرداند.</li>
            </ul>
          </Section>
        </div>
      </div>
    </div>
  );
}
