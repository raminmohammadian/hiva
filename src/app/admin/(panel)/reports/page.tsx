import { db } from "@/lib/db";
import { AdminPageHeader, Badge, Section, StatCard } from "@/components/admin/ui";
import { formatMoney } from "@/lib/utils";

const statusLabels: Record<string, string> = {
  NEW: "جدید",
  REVIEWING: "در بررسی",
  QUOTED: "قیمت اعلام‌شده",
  WON: "تبدیل‌شده",
  CLOSED: "بسته",
};

export default async function AdminReportsPage() {
  const [orders, topProducts, inquiries, variants] = await Promise.all([
    db.order.findMany({ select: { totalToman: true, status: true, createdAt: true } }),
    db.orderItem.groupBy({
      by: ["name"],
      _sum: { quantity: true, lineTotalToman: true },
      orderBy: { _sum: { lineTotalToman: "desc" } },
      take: 6,
    }),
    db.inquiry.groupBy({ by: ["type", "status"], _count: true }),
    db.productVariant.findMany({
      where: { isActive: true },
      include: { product: { select: { name: true, priceToman: true } } },
    }),
  ]);

  const active = orders.filter((order) => order.status !== "CANCELLED");
  const revenue = active.reduce((sum, order) => sum + order.totalToman, 0);
  const average = active.length > 0 ? Math.round(revenue / active.length) : 0;

  const months: { label: string; totalToman: number }[] = [];
  for (let index = 5; index >= 0; index -= 1) {
    const date = new Date();
    date.setMonth(date.getMonth() - index, 1);
    const label = new Intl.DateTimeFormat("fa-IR", { month: "long" }).format(date);
    const totalToman = active
      .filter(
        (order) =>
          order.createdAt.getMonth() === date.getMonth() && order.createdAt.getFullYear() === date.getFullYear(),
      )
      .reduce((sum, order) => sum + order.totalToman, 0);
    months.push({ label, totalToman });
  }
  const maxMonth = Math.max(...months.map((month) => month.totalToman), 1);

  const inventoryValue = variants.reduce((sum, variant) => sum + variant.stock * variant.product.priceToman, 0);
  const units = variants.reduce((sum, variant) => sum + variant.stock, 0);

  const pipeline = ["NEW", "REVIEWING", "QUOTED", "WON", "CLOSED"].map((status) => ({
    status,
    manufacturing: inquiries.find((entry) => entry.type === "MANUFACTURING" && entry.status === status)?._count ?? 0,
    wholesale: inquiries.find((entry) => entry.type === "WHOLESALE" && entry.status === status)?._count ?? 0,
  }));

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="تحلیل"
        title="گزارش‌ها"
        description="شاخص‌های فقط‌خواندنی از دادهٔ زنده. مالی، بهای تمام‌شده و تحلیل تولید از ماژول‌های آینده هستند."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="درآمد ثبت‌شده" value={formatMoney(revenue)} note={`${active.length} سفارش`} />
        <StatCard label="میانگین سفارش" value={formatMoney(average)} note="بدون سفارش‌های لغوشده" />
        <StatCard label="ارزش موجودی" value={formatMoney(inventoryValue)} note={`${units} عدد در انبار`} />
        <StatCard
          label="درخواست‌های باز"
          value={pipeline.filter((p) => !["WON", "CLOSED"].includes(p.status)).reduce((sum, p) => sum + p.manufacturing + p.wholesale, 0)}
          note="تولید + عمده‌فروشی"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Section title="درآمد — شش ماه گذشته" description="مبلغ سفارش‌های ثبت‌شده، بدون سفارش‌های لغوشده.">
          <div className="flex h-44 items-end gap-3">
            {months.map((month) => (
              <div key={month.label} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-[0.62rem] text-[#7b7c76]">{month.totalToman ? formatMoney(month.totalToman) : "—"}</span>
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full bg-[#3d4438]"
                    style={{ height: `${Math.max(2, Math.round((month.totalToman / maxMonth) * 100))}%` }}
                    title={`${month.label}: ${formatMoney(month.totalToman)}`}
                  />
                </div>
                <span className="text-[0.64rem] text-[#8a8b84]">{month.label}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="پرفروش‌ترین قطعه‌ها" description="بر اساس ارزش ثبت‌شدهٔ خطوط سفارش.">
          {topProducts.length === 0 ? (
            <p className="py-6 text-center text-[0.8rem] text-[#8a8b84]">هنوز فروشی ثبت نشده است.</p>
          ) : (
            <ul className="divide-y divide-[#f0ece3]">
              {topProducts.map((product) => (
                <li key={product.name} className="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <p className="text-[0.8rem]">{product.name}</p>
                    <p className="text-[0.68rem] text-[#8a8b84]">{product._sum.quantity ?? 0} عدد</p>
                  </div>
                  <span className="text-[0.8rem]">{formatMoney(product._sum.lineTotalToman ?? 0)}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <Section title="مسیر درخواست‌ها" description="درخواست‌های تولید و عمده‌فروشی به تفکیک مرحله.">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>مرحله</th>
                <th>تولید</th>
                <th>عمده‌فروشی</th>
              </tr>
            </thead>
            <tbody>
              {pipeline.map((row) => (
                <tr key={row.status}>
                  <td>
                    <Badge tone={row.status === "WON" ? "success" : row.status === "NEW" ? "warning" : "neutral"}>
                      {statusLabels[row.status] ?? row.status}
                    </Badge>
                  </td>
                  <td>{row.manufacturing}</td>
                  <td>{row.wholesale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[0.7rem] text-[#9a9b94]">
          بهای تمام‌شده، حاشیهٔ سود و بازده تولید به ماژول‌های مالی و کارگاه نیاز دارد.
        </p>
      </Section>
    </div>
  );
}
