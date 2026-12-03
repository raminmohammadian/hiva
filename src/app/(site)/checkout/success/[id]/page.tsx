import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { db } from "@/lib/db";
import { formatDateTime, formatMoney, toFaDigits } from "@/lib/utils";

export const metadata: Metadata = { title: "سفارش ثبت شد" };

type Params = Promise<{ id: string }>;

export default async function OrderSuccessPage({ params }: { params: Params }) {
  const { id } = await params;
  const order = await db.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) notFound();

  return (
    <section className="container-hiva py-16 lg:py-24">
      <div className="mx-auto max-w-2xl">
        <div className="flex size-12 items-center justify-center rounded-full border border-sage/50 bg-sage/10">
          <Check className="size-5 text-sage" />
        </div>
        <p className="mt-6 text-[0.78rem] text-sage">سفارش ثبت شد</p>
        <h1 className="type-h2 mt-3">سپاسگزاریم، {order.customerName.split(" ")[0]}.</h1>
        <p className="mt-4 text-sm leading-8 text-muted">
          سفارش <span className="text-ink">{order.orderNumber}</span> در {formatDateTime(order.createdAt)} ثبت شد.
          آتلیه هر سفارش را شخصاً بررسی می‌کند و برای هماهنگی پرداخت و ارسال به {order.email} پیام می‌دهد.
        </p>

        <div className="mt-9 border border-line">
          <ul className="divide-y divide-line">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-4 px-5 py-4">
                <div>
                  <p className="text-sm">{item.name}</p>
                  <p className="text-[0.76rem] text-muted">
                    {item.color} · {item.size} · {toFaDigits(item.quantity)} عدد
                  </p>
                </div>
                <p className="text-sm">{formatMoney(item.lineTotalToman, order.currency)}</p>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 border-t border-line bg-surface px-5 py-4 text-sm">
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
        </div>

        <div className="mt-6 border border-line p-4 text-[0.82rem] leading-7 text-muted">
          <p className="font-medium text-ink">نشانی تحویل</p>
          <p className="mt-1">
            {order.customerName}
            <br />
            {order.addressLine1}
            {order.addressLine2 ? (
              <>
                <br />
                {order.addressLine2}
              </>
            ) : null}
            <br />
            {order.city}
            {order.region ? `، ${order.region}` : ""} {order.postalCode}
            <br />
            {order.country}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/shop" className="btn btn-primary">
            ادامهٔ خرید
          </Link>
          <Link href="/account" className="btn btn-outline">
            حساب کاربری
          </Link>
        </div>
        <p className="mt-6 text-[0.76rem] text-muted">
          وضعیت پرداخت: {order.paymentStatus === "PAID" ? "پرداخت‌شده" : order.paymentStatus === "REFUNDED" ? "بازگشت وجه" : "پرداخت‌نشده"} · پرداخت آنلاین انجام نشده است
        </p>
      </div>
    </section>
  );
}
