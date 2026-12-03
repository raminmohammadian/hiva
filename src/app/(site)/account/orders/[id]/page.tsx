import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { formatDateTime, formatMoney, toFaDigits } from "@/lib/utils";

export const metadata: Metadata = { title: "جزئیات سفارش" };

const statusLabels: Record<string, string> = {
  PENDING: "در انتظار تأیید",
  CONFIRMED: "تأیید شده",
  IN_PRODUCTION: "در تولید",
  SHIPPED: "ارسال شده",
  COMPLETED: "تکمیل شده",
  CANCELLED: "لغو شده",
  RETURNED: "مرجوع شده",
};

const paymentLabels: Record<string, string> = {
  UNPAID: "پرداخت‌نشده",
  PENDING: "در انتظار پرداخت",
  PAID: "پرداخت‌شده",
  FAILED: "ناموفق",
  REFUNDED: "بازگشت وجه",
  PARTIALLY_REFUNDED: "بازگشت بخشی از وجه",
};

type Params = Promise<{ id: string }>;

export default async function AccountOrderPage({ params }: { params: Params }) {
  const user = await getSessionUser();
  if (!user) redirect("/account/login");
  const { id } = await params;

  const order = await db.order.findFirst({
    where: { id, OR: [{ userId: user.id }, ...(user.role === "ADMIN" ? [{}] : [])] },
    include: { items: true },
  });
  if (!order) notFound();

  return (
    <section className="container-hiva py-12 lg:py-16">
      <Link href="/account" className="link-underline text-muted">
        بازگشت به حساب
      </Link>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="text-[0.78rem] text-sage">سفارش {order.orderNumber}</p>
          <h1 className="type-h3 mt-2">{order.items[0]?.name ?? "سفارش"}</h1>
          <p className="mt-2 text-xs text-muted">ثبت‌شده در {formatDateTime(order.createdAt)}</p>
        </div>
        <span className="border border-line px-3 py-1.5 text-[0.76rem]">
          {statusLabels[order.status] ?? order.status} · {paymentLabels[order.paymentStatus] ?? order.paymentStatus}
        </span>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <ul className="divide-y divide-line border-y border-line">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-4 py-5">
              <div>
                <p className="text-sm">{item.name}</p>
                <p className="mt-1 text-xs text-muted">
                  {item.color} · سایز {item.size} · {toFaDigits(item.quantity)} عدد
                </p>
              </div>
              <p className="text-sm">{formatMoney(item.lineTotalToman, order.currency)}</p>
            </li>
          ))}
        </ul>
        <aside className="h-fit border border-line bg-surface p-5">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">جمع قطعات</dt>
              <dd>{formatMoney(order.subtotalToman, order.currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">ارسال</dt>
              <dd>{order.shippingToman === 0 ? "رایگان" : formatMoney(order.shippingToman, order.currency)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-2 text-base">
              <dt>مبلغ کل</dt>
              <dd>{formatMoney(order.totalToman, order.currency)}</dd>
            </div>
          </dl>
          <div className="mt-5 border-t border-line pt-4 text-[0.82rem] leading-7 text-muted">
            <p className="font-medium text-ink">تحویل به</p>
            <p className="mt-1">
              {order.addressLine1}
              {order.addressLine2 ? `، ${order.addressLine2}` : ""}
              <br />
              {order.city}
              {order.region ? `، ${order.region}` : ""} {order.postalCode}
              <br />
              {order.country}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
