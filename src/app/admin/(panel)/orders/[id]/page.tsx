import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { updateOrderStatus, updatePaymentStatus } from "@/server/actions/admin-commerce";
import { AdminPageHeader, Badge, Flash, Section } from "@/components/admin/ui";
import { formatDateTime, formatMoney } from "@/lib/utils";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ saved?: string; error?: string }>;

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

const channelLabels: Record<string, string> = {
  RETAIL: "خرده‌فروشی",
  WHOLESALE: "عمده‌فروشی",
};

export default async function AdminOrderDetailPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const { id } = await params;
  const query = await searchParams;
  const order = await db.order.findUnique({
    where: { id },
    include: { items: { include: { product: { select: { slug: true } } } }, user: true },
  });
  if (!order) notFound();

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="فروش"
        title={`سفارش ${order.orderNumber}`}
        description={`ثبت‌شده در ${formatDateTime(order.createdAt)} · کانال ${channelLabels[order.channel] ?? order.channel}`}
        actions={
          <Link href="/admin/orders" className="admin-btn admin-btn-ghost">
            همهٔ سفارش‌ها
          </Link>
        }
      />
      <Flash saved={query.saved} error={query.error} />

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <Section title="اقلام">
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>قطعه</th>
                    <th>گونه</th>
                    <th>تعداد</th>
                    <th className="text-end">قیمت واحد</th>
                    <th className="text-end">جمع خط</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        {item.product ? (
                          <Link href={`/product/${item.product.slug}`} className="underline underline-offset-4">
                            {item.name}
                          </Link>
                        ) : (
                          item.name
                        )}
                      </td>
                      <td className="text-[0.76rem] text-[#6f726b]">
                        {item.color} · {item.size}
                        {item.sku ? <span className="block font-mono text-[0.66rem] text-[#9a9b94]" dir="ltr">{item.sku}</span> : null}
                      </td>
                      <td>{item.quantity}</td>
                      <td className="text-end">{formatMoney(item.unitPriceToman, order.currency)}</td>
                      <td className="text-end">{formatMoney(item.lineTotalToman, order.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <dl className="mt-4 space-y-1.5 border-t border-[#eee9df] pt-3 text-[0.82rem]">
              <div className="flex justify-between">
                <dt className="text-[#8a8b84]">جمع قطعات</dt>
                <dd>{formatMoney(order.subtotalToman, order.currency)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#8a8b84]">ارسال</dt>
                <dd>{order.shippingToman === 0 ? "رایگان" : formatMoney(order.shippingToman, order.currency)}</dd>
              </div>
              <div className="flex justify-between border-t border-[#eee9df] pt-1.5 text-[0.92rem]">
                <dt>مبلغ کل</dt>
                <dd>{formatMoney(order.totalToman, order.currency)}</dd>
              </div>
            </dl>
          </Section>

          <Section title="مشتری و تحویل">
            <div className="grid gap-5 sm:grid-cols-2 text-[0.82rem]">
              <div>
                <p className="admin-label">مشتری</p>
                <p>{order.customerName}</p>
                <p className="text-[#6f726b]" dir="ltr">{order.email}</p>
                <p className="text-[#6f726b]">{order.phone}</p>
                {order.company ? <p className="text-[#6f726b]">{order.company}</p> : null}
                {order.user ? <p className="mt-1 text-[0.72rem] text-[#9a9b94]">حساب: {order.user.email}</p> : null}
              </div>
              <div>
                <p className="admin-label">نشانی تحویل</p>
                <p>{order.addressLine1}</p>
                {order.addressLine2 ? <p>{order.addressLine2}</p> : null}
                <p>
                  {order.city}
                  {order.region ? `، ${order.region}` : ""} {order.postalCode}
                </p>
                <p>{order.country}</p>
              </div>
              {order.notes ? (
                <div className="sm:col-span-2">
                  <p className="admin-label">یادداشت مشتری</p>
                  <p className="whitespace-pre-line text-[#6f726b]">{order.notes}</p>
                </div>
              ) : null}
            </div>
          </Section>
        </div>

        <div className="space-y-4">
          <Section title="تأمین سفارش">
            <p className="mb-3">
              <Badge tone="info">{statusLabels[order.status] ?? order.status}</Badge>
            </p>
            <form action={updateOrderStatus} className="space-y-2">
              <input type="hidden" name="id" value={order.id} />
              <label className="admin-label">وضعیت</label>
              <select name="status" defaultValue={order.status} className="admin-input">
                <option value="PENDING">در انتظار تأیید</option>
                <option value="CONFIRMED">تأیید شده</option>
                <option value="IN_PRODUCTION">در تولید</option>
                <option value="SHIPPED">ارسال شده</option>
                <option value="COMPLETED">تکمیل شده</option>
                <option value="CANCELLED">لغو شده</option>
                <option value="RETURNED">مرجوع شده</option>
              </select>
              <button type="submit" className="admin-btn admin-btn-primary w-full">
                به‌روزرسانی وضعیت
              </button>
            </form>
            <p className="mt-2 text-[0.72rem] leading-7 text-[#9a9b94]">
              با لغو یا مرجوعی، موجودی فقط یک‌بار و به‌صورت خودکار به انبار برمی‌گردد؛ تغییر وضعیت‌های تکراری موجودی را دوباره اضافه نمی‌کند.
            </p>
          </Section>

          <Section title="پرداخت">
            <p className="mb-3">
              <Badge tone={order.paymentStatus === "PAID" ? "success" : order.paymentStatus === "REFUNDED" ? "danger" : "warning"}>
                {paymentLabels[order.paymentStatus] ?? order.paymentStatus}
              </Badge>
            </p>
            <form action={updatePaymentStatus} className="space-y-2">
              <input type="hidden" name="id" value={order.id} />
              <label className="admin-label">وضعیت پرداخت</label>
              <select name="paymentStatus" defaultValue={order.paymentStatus} className="admin-input">
                <option value="UNPAID">پرداخت‌نشده</option>
                <option value="PENDING">در انتظار پرداخت</option>
                <option value="PAID">پرداخت‌شده</option>
                <option value="FAILED">ناموفق</option>
                <option value="REFUNDED">بازگشت وجه</option>
                <option value="PARTIALLY_REFUNDED">بازگشت بخشی از وجه</option>
              </select>
              <button type="submit" className="admin-btn admin-btn-ghost w-full">
                به‌روزرسانی پرداخت
              </button>
            </form>
          </Section>

          <Section title="تماس">
            <a href={`mailto:${order.email}?subject=سفارش هیوا ${order.orderNumber}`} className="admin-btn admin-btn-ghost w-full">
              ایمیل به مشتری
            </a>
          </Section>
        </div>
      </div>
    </div>
  );
}
