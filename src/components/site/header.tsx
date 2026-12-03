"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, User, X, Search } from "lucide-react";
import { Logo } from "@/components/site/logo";
import { cx, toFaDigits } from "@/lib/utils";

const nav = [
  { href: "/collections", label: "مجموعه‌ها" },
  { href: "/shop", label: "فروشگاه" },
  { href: "/manufacturing", label: "تولید" },
  { href: "/wholesale", label: "عمده‌فروشی" },
  { href: "/about", label: "درباره هیوا" },
  { href: "/contact", label: "تماس" },
];

export function SiteHeader({
  cartCount,
  announcement,
  signedIn,
}: {
  cartCount: number;
  announcement: string | null;
  signedIn: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      {announcement ? (
        <div className="bg-ink text-ivory">
          <div className="container-hiva flex min-h-9 items-center justify-center py-1.5">
            <p className="text-center text-[0.78rem] leading-6 text-ivory/85">{announcement}</p>
          </div>
        </div>
      ) : null}

      <header
        className={cx(
          "sticky top-0 z-40 border-b transition-colors duration-300",
          scrolled ? "border-line bg-ivory/92 backdrop-blur-md" : "border-transparent bg-ivory",
        )}
      >
        <div className="container-hiva flex h-[4.4rem] items-center justify-between gap-6 lg:h-[5rem]">
          <div className="flex items-center gap-8">
            <Logo />
            <nav aria-label="فهرست اصلی" className="hidden items-center gap-7 lg:flex">
              {nav.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cx(
                      "relative text-[0.82rem] font-medium transition-colors",
                      active ? "text-ink" : "text-muted hover:text-ink",
                    )}
                  >
                    {item.label}
                    {active ? (
                      <span className="absolute -bottom-2 right-0 h-px w-full bg-ink" aria-hidden />
                    ) : null}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1 sm:gap-2.5">
            <Link
              href="/shop"
              aria-label="جست‌وجو در فروشگاه"
              className="hidden size-10 items-center justify-center text-ink transition-opacity hover:opacity-60 sm:flex"
            >
              <Search className="size-[1.05rem]" strokeWidth={1.5} />
            </Link>
            <Link
              href={signedIn ? "/account" : "/account/login"}
              aria-label={signedIn ? "حساب کاربری" : "ورود"}
              className="flex size-10 items-center justify-center text-ink transition-opacity hover:opacity-60"
            >
              <User className="size-[1.05rem]" strokeWidth={1.5} />
            </Link>
            <Link
              href="/cart"
              aria-label={`سبد خرید، ${toFaDigits(cartCount)} قطعه`}
              className="relative flex size-10 items-center justify-center text-ink transition-opacity hover:opacity-60"
            >
              <ShoppingBag className="size-[1.05rem]" strokeWidth={1.5} />
              {cartCount > 0 ? (
                <span className="absolute -left-0.5 top-0.5 flex min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[0.62rem] leading-4 text-ivory">
                  {toFaDigits(cartCount)}
                </span>
              ) : null}
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="باز کردن فهرست"
              aria-expanded={open}
              className="mr-0.5 flex size-10 items-center justify-center text-ink lg:hidden"
            >
              <Menu className="size-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <div
        className={cx(
          "fixed inset-0 z-50 flex flex-col bg-ivory transition-opacity duration-300 lg:hidden",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        aria-hidden={!open}
        role="dialog"
        aria-modal="true"
        aria-label="فهرست سایت"
      >
        <div className="container-hiva flex h-[4.4rem] items-center justify-between">
          <Logo />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="بستن فهرست"
            className="flex size-10 items-center justify-center text-ink"
          >
            <X className="size-5" strokeWidth={1.5} />
          </button>
        </div>
        <nav aria-label="فهرست موبایل" className="container-hiva flex flex-1 flex-col justify-between overflow-y-auto pb-10 pt-6">
          <ul>
            {nav.map((item, index) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex items-baseline gap-4 border-b border-line/70 py-4 text-[1.7rem] leading-snug text-ink"
                >
                  <span className="text-[0.72rem] text-muted">{toFaDigits(String(index + 1).padStart(2, "0"))}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between pt-8">
            <Link href="/cart" className="link-underline text-ink">
              سبد خرید ({toFaDigits(cartCount)})
            </Link>
            <Link href={signedIn ? "/account" : "/account/login"} className="link-underline text-ink">
              {signedIn ? "حساب کاربری" : "ورود"}
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}
