"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  LayoutTemplate,
  Images,
  Image as ImageIcon,
  Palette,
  Type,
  FileText,
  Shirt,
  Tags,
  Boxes,
  ShoppingCart,
  Users,
  Factory,
  Handshake,
  BarChart3,
  Settings,
  ShieldCheck,
  Menu,
  X,
  ExternalLink,
  LogOut,
} from "lucide-react";
import { cx } from "@/lib/utils";
import { logout } from "@/server/actions/auth";
import type { SessionUser } from "@/lib/auth";

const groups: { label: string; items: { href: string; label: string; icon: typeof LayoutDashboard; exact?: boolean }[] }[] = [
  {
    label: "نمای کلی",
    items: [{ href: "/admin", label: "داشبورد", icon: LayoutDashboard, exact: true }],
  },
  {
    label: "فروشگاه",
    items: [
      { href: "/admin/homepage", label: "صفحهٔ اصلی", icon: LayoutTemplate },
      { href: "/admin/banners", label: "بنرها", icon: Images },
      { href: "/admin/media", label: "کتابخانهٔ رسانه", icon: ImageIcon },
      { href: "/admin/appearance", label: "ظاهر سایت", icon: Palette },
      { href: "/admin/typography", label: "تایپوگرافی", icon: Type },
      { href: "/admin/content", label: "صفحات محتوا", icon: FileText },
    ],
  },
  {
    label: "کاتالوگ",
    items: [
      { href: "/admin/products", label: "محصولات", icon: Shirt },
      { href: "/admin/categories", label: "دسته‌ها و مجموعه‌ها", icon: Tags },
      { href: "/admin/inventory", label: "موجودی", icon: Boxes },
    ],
  },
  {
    label: "فروش",
    items: [
      { href: "/admin/orders", label: "سفارش‌ها", icon: ShoppingCart },
      { href: "/admin/customers", label: "مشتریان", icon: Users },
    ],
  },
  {
    label: "تولید",
    items: [
      { href: "/admin/manufacturing", label: "درخواست‌های تولید", icon: Factory },
      { href: "/admin/inquiries", label: "عمده‌فروشی", icon: Handshake },
    ],
  },
  {
    label: "سیستم",
    items: [
      { href: "/admin/reports", label: "گزارش‌ها", icon: BarChart3 },
      { href: "/admin/settings", label: "تنظیمات", icon: Settings },
      { href: "/admin/users", label: "تیم و دسترسی", icon: ShieldCheck },
    ],
  },
];

const roleLabels: Record<string, string> = {
  ADMIN: "مدیر",
  STAFF: "کارمند",
  CUSTOMER: "مشتری",
};

export function AdminShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="admin-body flex min-h-svh" dir="rtl" lang="fa">
      {/* Sidebar */}
      <aside
        className={cx(
          "fixed inset-y-0 right-0 z-40 flex w-[15.5rem] flex-col bg-[#1c1f1c] text-[#f3f0e8] transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Link href="/admin" className="admin-brand text-[1.05rem] tracking-[0.32em] text-[#f3f0e8]">
            HIVA
          </Link>
          <button type="button" className="lg:hidden" onClick={() => setOpen(false)} aria-label="بستن منو">
            <X className="size-4" />
          </button>
        </div>
        <p className="px-5 pb-4 text-[0.66rem] text-[#8e938a]">پنل استودیو</p>

        <nav className="flex-1 overflow-y-auto px-3 pb-6" aria-label="منوی مدیریت">
          {groups.map((group) => (
            <div key={group.label} className="mb-5">
              <p className="px-2 pb-1.5 text-[0.66rem] text-[#7d827a]">{group.label}</p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isActive(item.href, item.exact);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cx(
                          "flex items-center gap-2.5 rounded px-2 py-1.5 text-[0.8rem] transition-colors",
                          active
                            ? "bg-[#333a31] text-[#f6f3ea]"
                            : "text-[#b9beb4] hover:bg-[#262a25] hover:text-[#f3f0e8]",
                        )}
                      >
                        <item.icon className="size-3.5" strokeWidth={1.5} />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-[#30352e] p-3">
          <div className="flex items-center gap-2.5 rounded px-2 py-2">
            <span className="flex size-7 items-center justify-center rounded-full bg-[#3a4137] text-[0.62rem]">
              {user.name.slice(0, 2)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.74rem]">{user.name}</p>
              <p className="truncate text-[0.64rem] text-[#8e938a]">{roleLabels[user.role] ?? user.role}</p>
            </div>
          </div>
          <div className="mt-1 flex items-center gap-1">
            <Link
              href="/"
              target="_blank"
              className="flex flex-1 items-center gap-1.5 rounded px-2 py-1.5 text-[0.72rem] text-[#b9beb4] hover:bg-[#262a25] hover:text-[#f3f0e8]"
            >
              <ExternalLink className="size-3" /> دیدن سایت
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded px-2 py-1.5 text-[0.72rem] text-[#b9beb4] hover:bg-[#262a25] hover:text-[#f3f0e8]"
              >
                <LogOut className="size-3" /> خروج
              </button>
            </form>
          </div>
        </div>
      </aside>

      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          aria-label="بستن ناوبری"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col lg:pr-[15.5rem]">
        <div className="flex h-14 items-center justify-between border-b border-[#e5e0d6] bg-[#fbf9f4] px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="باز کردن ناوبری"
            className="flex items-center gap-2 text-[0.82rem]"
          >
            <Menu className="size-4" /> منو
          </button>
          <span className="text-[0.66rem] text-[#8a8b84]">پنل هیوا</span>
        </div>
        <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
