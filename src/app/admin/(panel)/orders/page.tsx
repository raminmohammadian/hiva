import Link from "next/link";
import { db } from "@/lib/db";
import { AdminPageHeader, Badge, Flash } from "@/components/admin/ui";
import { formatDate, formatMoney } from "@/lib/utils";

const tone: Record<string, "neutral" | "success" | "warning" | "danger" | "info"> = {
  PENDING: "warning",
  CONFIRMED: "info",
  IN_PRODUCTION: "info",
  SHIPPED: "success",
  COMPLETED: "success",
  CANCELLED: "danger",
  RETURNED: "warning",
};

const statusLabels: Record<string, string> = {
  PENDING: "در انتظار تأیید",
  CONFIRMED: "تأیید شده",
  IN_PRODUCTION: "در تولید",
  SHIPPED: "ارسال شده",
  COMPLETED: "تکمیل شده",
  CANCELLED: "لغو شده",
  RETURNED: "مرجوع شده",
};

type SearchParams = Promise<{ saved?: string; error?: string; status?: string }>;

export default async function AdminOrdersPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const status = params.status;
  const orders = await db.order.findMany({
    where: status ? { status } : undefined,
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  const total = orders.reduce((sum, order) => sum + order.totalToman, 0);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="فروش"
        title="سفارش‌ها"
        description="سفارش‌های خرده که از مسیر تسویه ثبت شده‌اند. پرداخت را آتلیه تأیید می‌کند — در این نسخه درگاه پرداختی متصل نیست."
      />
      <Flash saved={params.saved} error={params.error} />

      <div className="flex flex-wrap items-end gap-2">
        {[
          { value: "", label: "همه" },
          { value: "PENDING", label: "در انتظار" },
          { value: "CONFIRMED", label: "تأیید شده" },
          { value: "IN_PRODUCTION", label: "در تولید" },
          { value: "SHIPPED", label: "ارسال شده" },
          { value: "COMPLETED", label: "تکمیل شده" },
          { value: "CANCELLED", label: "لغو شده" },
          { value: "RETURNED", label: "مرجوع شده" },
        ].map((option) => (
          <Link
            key={option.value}
            href={option.value ? `/admin/orders?status=${option.value}` : "/admin/orders"}
            className={`admin-btn ${status === option.value || (!status && !option.value) ? "admin-btn-primary" : "admin-btn-ghost"}`}
          >
            {option.label}
          </Link>
        ))}
        <span className="ms-auto text-[0.76rem] text-[#8a8b84]">
          {orders.length} سفارش · {formatMoney(total)} ثبت‌شده
        </span>
      </div>

      <div className="admin-card overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr>
              <th>سفارش</th>
              <th>مشتری</th>
              <th className="hidden md:table-cell">اقلام</th>
              <th className="hidden sm:table-cell">تاریخ</th>
              <th>وضعیت</th>
              <th className="text-end">مبلغ</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link href={`/admin/orders/${order.id}`} className="underline underline-offset-4">
                    {order.orderNumber}
                  </Link>
                </td>
                <td>
                  <p className="text-[0.82rem]">{order.customerName}</p>
                  <p className="text-[0.7rem] text-[#8a8b84]" dir="ltr">
                    {order.email}
                  </p>
                </td>
                <td className="hidden text-[0.74rem] text-[#6f726b] md:table-cell">
                  {order.items.reduce((sum, item) => sum + item.quantity, 0)} عدد
                </td>
                <td className="hidden text-[0.74rem] text-[#8a8b84] sm:table-cell">{formatDate(order.createdAt)}</td>
                <td>
                  <Badge tone={tone[order.status] ?? "neutral"}>{statusLabels[order.status] ?? order.status}</Badge>
                </td>
                <td className="text-end">{formatMoney(order.totalToman, order.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 ? <p className="py-8 text-center text-[0.82rem] text-[#8a8b84]">سفارشی با این فیلتر نیست.</p> : null}
      </div>
    </div>
  );
}
