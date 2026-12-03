import { db } from "@/lib/db";
import { AdminPageHeader, Badge, Flash } from "@/components/admin/ui";
import { formatDate, formatMoney, initials } from "@/lib/utils";

type SearchParams = Promise<{ saved?: string; error?: string }>;

export default async function AdminCustomersPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const customers = await db.user.findMany({
    where: { role: "CUSTOMER" },
    include: { orders: { select: { totalToman: true, status: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="فروش"
        title="مشتریان"
        description="حساب‌های خرده که هنگام ثبت‌نام یا تسویه ساخته شده‌اند. حساب‌های عمده در این نسخه از طریق درخواست‌ها پیگیری می‌شوند."
      />
      <Flash saved={params.saved} error={params.error} />

      <div className="admin-card overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr>
              <th>مشتری</th>
              <th className="hidden sm:table-cell">عضویت</th>
              <th>سفارش‌ها</th>
              <th>ارزش کل</th>
              <th>وضعیت</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => {
              const value = customer.orders
                .filter((order) => order.status !== "CANCELLED")
                .reduce((sum, order) => sum + order.totalToman, 0);
              return (
                <tr key={customer.id}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-7 items-center justify-center rounded-full bg-[#f1eee6] text-[0.62rem]">
                        {initials(customer.name)}
                      </span>
                      <div>
                        <p className="text-[0.8rem]">{customer.name}</p>
                        <p className="text-[0.68rem] text-[#8a8b84]" dir="ltr">{customer.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden text-[0.72rem] text-[#8a8b84] sm:table-cell">{formatDate(customer.createdAt)}</td>
                  <td>{customer.orders.length}</td>
                  <td>{formatMoney(value)}</td>
                  <td>
                    <Badge tone={customer.isActive ? "success" : "danger"}>{customer.isActive ? "فعال" : "غیرفعال"}</Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {customers.length === 0 ? <p className="py-8 text-center text-[0.8rem] text-[#8a8b84]">هنوز حساب مشتری ساخته نشده است.</p> : null}
      </div>
    </div>
  );
}
