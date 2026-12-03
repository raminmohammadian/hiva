import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { getCart } from "@/lib/cart";
import { getSessionUser } from "@/lib/auth";
import { getSiteSettings, isThemePreviewEnabled } from "@/lib/settings";
import { getBanners } from "@/lib/catalog";
import { disableThemePreview } from "@/server/actions/admin-content";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [cart, settings, user, announcementBanners, preview] = await Promise.all([
    getCart(),
    getSiteSettings(),
    getSessionUser(),
    getBanners("ANNOUNCEMENT"),
    isThemePreviewEnabled(),
  ]);

  const announcement = announcementBanners[0]
    ? announcementBanners[0].title
    : settings.announcementEnabled
      ? settings.announcement
      : null;

  return (
    <div className="site-root flex min-h-svh flex-col" dir="rtl" lang="fa">
      {preview ? (
        <div className="sticky top-0 z-50 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-[#7a5a24] px-4 py-2 text-center text-[0.72rem] text-[#fdf7ea]">
          <span>پیشنمایش پیشنویس پوسته — فقط برای شما قابل مشاهده است</span>
          <form action={disableThemePreview}>
            <button type="submit" className="underline underline-offset-4">
              خروج از پیشنمایش
            </button>
          </form>
        </div>
      ) : null}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:right-4 focus:top-4 focus:z-[60] focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-ivory"
      >
        رفتن به محتوای اصلی
      </a>
      <SiteHeader cartCount={cart.count} announcement={announcement} signedIn={Boolean(user)} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
