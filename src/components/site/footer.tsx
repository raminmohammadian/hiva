import Link from "next/link";
import { ArrowUpLeft, Instagram } from "lucide-react";
import type { SiteSettings } from "@/lib/settings";
import { toFaDigits } from "@/lib/utils";

const columns = [
  {
    title: "فروشگاه",
    links: [
      { href: "/shop", label: "همه قطعات" },
      { href: "/shop?category=shirts", label: "پیراهن‌ها" },
      { href: "/shop?category=overshirts", label: "اورشرت‌ها" },
      { href: "/collections", label: "مجموعه‌ها" },
      { href: "/pages/size-guide", label: "راهنمای سایز" },
    ],
  },
  {
    title: "خانه هیوا",
    links: [
      { href: "/about", label: "درباره هیوا" },
      { href: "/manufacturing", label: "تولید برای همکاران" },
      { href: "/wholesale", label: "عمده‌فروشی و همکاری" },
      { href: "/contact", label: "تماس با ما" },
    ],
  },
  {
    title: "خدمات مشتریان",
    links: [
      { href: "/account", label: "حساب کاربری" },
      { href: "/cart", label: "سبد خرید" },
      { href: "/pages/care-guide", label: "نگهداری و تعمیر" },
      { href: "/pages/size-guide", label: "اندازه‌ها و تن‌خور" },
    ],
  },
];

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="mt-auto bg-ink text-ivory">
      <div className="container-hiva pb-8 pt-[clamp(3rem,6vw,5rem)]">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1.6fr]">
          <div>
            <p className="brand-wordmark text-[clamp(3rem,8vw,6rem)] leading-[0.9]">HIVA</p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-ivory/60">{settings.tagline}</p>
            <p className="mt-8 max-w-xs text-xs leading-relaxed text-ivory/45">{settings.address}</p>
            <div className="mt-6 flex flex-col gap-1.5 text-xs text-ivory/60">
              <a href={`mailto:${settings.contactEmail}`} className="w-fit transition-colors hover:text-ivory">
                {settings.contactEmail}
              </a>
              <a
                href={`tel:${settings.contactPhone.replace(/[^\d+]/g, "")}`}
                className="w-fit transition-colors hover:text-ivory"
              >
                {settings.contactPhone}
              </a>
            </div>
            <div className="mt-7 flex items-center gap-4">
              <a
                href={settings.instagram}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="هیوا در اینستاگرام"
                className="flex size-9 items-center justify-center border border-ivory/20 transition-colors hover:border-ivory/60"
              >
                <Instagram className="size-4" strokeWidth={1.5} />
              </a>
              <a href={`mailto:${settings.contactEmail}`} className="link-underline text-ivory/70 hover:text-ivory">
                برای ما بنویسید <ArrowUpLeft className="size-3.5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <h2 className="text-[0.78rem] font-medium text-ivory/45">{column.title}</h2>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="text-sm text-ivory/75 transition-colors hover:text-ivory">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 grid gap-8 border-t border-ivory/15 pt-8 sm:grid-cols-2 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <h2 className="text-[0.78rem] font-medium text-ivory/45">تولید و همکاری</h2>
            <p className="mt-3 max-w-md text-xl leading-relaxed sm:text-2xl">
              برای برندها، فروشگاه‌ها و طراحان تولید می‌کنیم.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-ivory/60">
              <a href={`mailto:${settings.manufacturingEmail}`} className="hover:text-ivory">
                {settings.manufacturingEmail}
              </a>
              <a href={`mailto:${settings.wholesaleEmail}`} className="hover:text-ivory">
                {settings.wholesaleEmail}
              </a>
            </div>
          </div>
          <Link href="/manufacturing#enquiry" className="btn btn-ghost-light justify-self-start lg:justify-self-end">
            شروع درخواست تولید
          </Link>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-ivory/15 pt-6 text-[0.72rem] leading-6 text-ivory/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {toFaDigits(new Date().getFullYear())} {settings.brandName}. {settings.footerNote}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/pages/care-guide" className="hover:text-ivory">
              نگهداری
            </Link>
            <Link href="/pages/size-guide" className="hover:text-ivory">
              سایزبندی
            </Link>
            <Link href="/contact" className="hover:text-ivory">
              تماس
            </Link>
            <Link href="/admin" className="hover:text-ivory">
              پنل مدیریت
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
