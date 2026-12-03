import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { logout } from "@/server/actions/auth";
import { formatDate, formatMoney, initials, toFaDigits } from "@/lib/utils";

export const metadata: Metadata = { title: "حساب کاربری" };

const statusLabels: Record<string, string> = {
  PENDING: "در انتظار تأیید",
  CONFIRMED: "تأیید شده",
  IN_PRODUCTION: "در تولید",
  SHIPPED: "ارسال شده",
  COMPLETED: "تکمیل شده",
  CANCELLED: "لغو شده",
  RETURNED: "مرجوع شده",
};

const statusTone: Record<string, string> = {
  PENDING: "bg-taupe/20 text-ink",
  CONFIRMED: "bg-sage/20 text-ink",
  IN_PRODUCTION: "bg-sage/30 text-ink",
  SHIPPED: "bg-ink text-ivory",
  COMPLETED: "bg-ink/10 text-ink",
  CANCELLED: "bg-[#99372a]/10 text-[#7a2b20]",
  RETURNED: "bg-taupe/30 text-ink",
};

export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) redirect("/account/login");

  const orders = await db.order.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <section className="container-hiva py-12 lg:py-16">
      <div className="grid gap-10 lg:grid-cols-[18rem_1fr] lg:gap-16">
        <aside>
          <div className="flex items-center gap-4">
            <span className="flex size-14 items-center justify-center rounded-full bg-ink text-base text-ivory">
              {initials(user.name)}
            </span>
            <div>
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-muted" dir="ltr">
                {user.email}
              </p>
            </div>
          </div>
          <div className="mt-8 border-t border-line pt-5">
            <p className="text-[0.76rem] text-muted">مشتری از</p>
            <p className="mt-1 text-sm">{formatDate(orders[orders.length - 1]?.createdAt ?? new Date())}</p>
          </div>
          <nav className="mt-8 space-y-2.5 text-sm">
            <Link href="/shop" className="block text-muted hover:text-ink">
              ادامهٔ خرید
            </Link>
            <Link href="/pages/size-guide" className="block text-muted hover:text-ink">
              راهنمای سایز
            </Link>
            <Link href="/pages/care-guide" className="block text-muted hover:text-ink">
              نگهداری و تعمیر
            </Link>
            {user.role === "ADMIN" || user.role === "STAFF" ? (
              <Link href="/admin" className="block text-ink">
                پنل مدیریت
              </Link>
            ) : null}
          </nav>
          <form action={logout} className="mt-8">
            <button type="submit" className="inline-flex items-center gap-2 text-[0.8rem] text-muted hover:text-ink">
              <LogOut className="size-3.5" /> خروج از حساب
            </button>
          </form>
        </aside>

        <div>
          <p className="text-[0.78rem] text-sage">حساب کاربری</p>
          <h1 className="type-h2 mt-3">خوش آمدید.</h1>

          <div className="mt-10 flex items-baseline justify-between border-b border-line pb-4">
            <h2 className="text-sm font-medium">سفارش‌ها</h2>
            <span className="text-xs text-muted">{toFaDigits(orders.length)} سفارش</span>
          </div>

          {orders.length === 0 ? (
            <div className="py-14">
              <p className="text-xl leading-relaxed">هنوز سفارشی ثبت نکرده‌اید.</p>
              <p className="mt-2 text-sm text-muted">اولین پیراهن شما در مجموعه منتظر است.</p>
              <Link href="/shop" className="btn btn-primary mt-6">
                دیدن مجموعه
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {orders.map((order) => (
                <li key={order.id} className="py-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <span className="text-sm">{order.orderNumber}</span>
                      <span className={`px-2 py-0.5 text-[0.72rem] ${statusTone[order.status] ?? "bg-surface"}`}>
                        {statusLabels[order.status] ?? order.status}
                      </span>
                    </div>
                    <span className="text-xs text-muted">{formatDate(order.createdAt)}</span>
                  </div>
                  <p className="mt-2 text-xs leading-6 text-muted">
                    {order.items.map((item) => `${item.name} (${item.size})`).join("، ")}
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm">{formatMoney(order.totalToman, order.currency)}</span>
                    <Link href={`/account/orders/${order.id}`} className="link-underline text-ink">
                      مشاهدهٔ سفارش
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
