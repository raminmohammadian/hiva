import Link from "next/link";
import {
  ArrowUpLeft,
  Boxes,
  Factory,
  Handshake,
  Plus,
  ShoppingCart,
  Users,
} from "lucide-react";
import { db } from "@/lib/db";
import { getAdminStats } from "@/lib/catalog";
import { formatDate, formatMoney, stockLabel } from "@/lib/utils";
import { AdminPageHeader, Badge, Section, StatCard } from "@/components/admin/ui";

const orderTone: Record<string, "neutral" | "success" | "warning" | "danger" | "info"> = {
  PENDING: "warning",
  CONFIRMED: "info",
  IN_PRODUCTION: "info",
  SHIPPED: "success",
  COMPLETED: "success",
  CANCELLED: "danger",
  RETURNED: "warning",
};

const orderStatusLabels: Record<string, string> = {
  PENDING: "در انتظار تأیید",
  CONFIRMED: "تأیید شده",
  IN_PRODUCTION: "در تولید",
  SHIPPED: "ارسال شده",
  COMPLETED: "تکمیل شده",
  CANCELLED: "لغو شده",
  RETURNED: "مرجوع شده",
};

export default async function AdminDashboard() {
  const [stats, recentOrders, recentInquiries, lowStock, featuredCount] = await Promise.all([
    getAdminStats(),
    db.order.findMany({ include: { items: true }, orderBy: { createdAt: "desc" }, take: 6 }),
    db.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    db.productVariant.findMany({
      where: { isActive: true, stock: { lte: 3 } },
      include: { product: { select: { name: true, slug: true } } },
      orderBy: { stock: "asc" },
      take: 6,
    }),
    db.product.count({ where: { status: "ACTIVE" } }),
  ]);

  const currency = "IRT";

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="نمای کلی"
        title="داشبورد استودیو"
        description="نمایی کاربردی از فروشگاه، کاتالوگ و مسیر تولید."
        actions={
          <>
            <Link href="/admin/products/new" className="admin-btn admin-btn-ghost">
              <Plus className="size-3.5" /> محصول جدید
            </Link>
            <Link href="/admin/banners" className="admin-btn admin-btn-primary">
              مدیریت بنرها
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="درآمد ثبت‌شده" value={formatMoney(stats.revenue, currency)} note={`${stats.orders} سفارش`} href="/admin/orders" />
        <StatCard label="مشتریان" value={stats.customers} note="حساب‌های ثبت‌شده" href="/admin/customers" />
        <StatCard label="محصولات فعال" value={featuredCount} note={`${stats.products} رکورد در کل`} href="/admin/products" />
        <StatCard label="گونه‌های کم‌موجود" value={stats.lowStock} note="۳ عدد یا کمتر" href="/admin/inventory" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/admin/manufacturing" className="admin-card flex items-center justify-between p-4 transition-colors hover:border-[#c9c2b4]">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-full bg-[#f1eee6]">
              <Factory className="size-4 text-[#5e605a]" />
            </span>
            <div>
              <p className="text-[0.88rem]">درخواست‌های تولید</p>
              <p className="text-[0.74rem] text-[#8a8b84]">درخواست‌های باز کارگاه</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">{stats.manufacturingRequests}</span>
            <ArrowUpLeft className="size-4 text-[#8a8b84]" />
          </div>
        </Link>
        <Link href="/admin/inquiries" className="admin-card flex items-center justify-between p-4 transition-colors hover:border-[#c9c2b4]">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-full bg-[#f1eee6]">
              <Handshake className="size-4 text-[#5e605a]" />
            </span>
            <div>
              <p className="text-[0.88rem]">درخواست‌های عمده‌فروشی</p>
              <p className="text-[0.74rem] text-[#8a8b84]">در انتظار بررسی یا اعلام قیمت</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">{stats.wholesaleInquiries}</span>
            <ArrowUpLeft className="size-4 text-[#8a8b84]" />
          </div>
        </Link>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Section
          title="سفارش‌های اخیر"
          description="سفارش‌هایی که از فروشگاه ثبت شده‌اند"
          actions={
            <Link href="/admin/orders" className="text-[0.76rem] text-[#4c5347] underline underline-offset-4">
              همهٔ سفارش‌ها
            </Link>
          }
        >
          {recentOrders.length === 0 ? (
            <p className="py-6 text-center text-[0.82rem] text-[#8a8b84]">
              هنوز سفارشی ثبت نشده است. سفارش‌های فروشگاه اینجا نمایش داده می‌شوند.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>سفارش</th>
                    <th>مشتری</th>
                    <th className="hidden sm:table-cell">تاریخ</th>
                    <th>وضعیت</th>
                    <th className="text-end">مبلغ</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <Link href={`/admin/orders/${order.id}`} className="underline underline-offset-4">
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="max-w-[10rem] truncate">{order.customerName}</td>
                      <td className="hidden text-[#8a8b84] sm:table-cell">{formatDate(order.createdAt)}</td>
                      <td>
                        <Badge tone={orderTone[order.status] ?? "neutral"}>
                          {orderStatusLabels[order.status] ?? order.status}
                        </Badge>
                      </td>
                      <td className="text-end">{formatMoney(order.totalToman, order.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>

        <Section
          title="مسیر تولید"
          description="آخرین درخواست‌های ورودی"
          actions={
            <Link href="/admin/manufacturing" className="text-[0.76rem] text-[#4c5347] underline underline-offset-4">
              باز کردن
            </Link>
          }
        >
          <ul className="divide-y divide-[#f0ece3]">
            {recentInquiries.map((inquiry) => (
              <li key={inquiry.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-3">
                  <Link
                    href={inquiry.type === "MANUFACTURING" ? "/admin/manufacturing" : "/admin/inquiries"}
                    className="truncate text-[0.82rem] hover:underline"
                  >
                    {inquiry.businessName || inquiry.name}
                  </Link>
                  <Badge tone={inquiry.type === "MANUFACTURING" ? "info" : "neutral"}>
                    {inquiry.type === "MANUFACTURING" ? "تولید" : "عمده"}
                  </Badge>
                </div>
                <p className="mt-0.5 truncate text-[0.72rem] text-[#8a8b84]">
                  {inquiry.reference} · {inquiry.productType ?? "عمومی"} · {formatDate(inquiry.createdAt)}
                </p>
              </li>
            ))}
            {recentInquiries.length === 0 ? (
              <li className="py-6 text-center text-[0.82rem] text-[#8a8b84]">هنوز درخواستی ثبت نشده است.</li>
            ) : null}
          </ul>
        </Section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Section
          title="پایش موجودی"
          description="گونه‌های با ۳ عدد یا کمتر"
          actions={
            <Link href="/admin/inventory" className="text-[0.76rem] text-[#4c5347] underline underline-offset-4">
              موجودی
            </Link>
          }
        >
          {lowStock.length === 0 ? (
            <p className="py-6 text-center text-[0.82rem] text-[#8a8b84]">موجودی همهٔ گونه‌ها مناسب است.</p>
          ) : (
            <ul className="divide-y divide-[#f0ece3]">
              {lowStock.map((variant) => (
                <li key={variant.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-[0.82rem]">{variant.product.name}</p>
                    <p className="text-[0.7rem] text-[#8a8b84]">
                      {variant.color} · {variant.size} · {variant.sku}
                    </p>
                  </div>
                  <Badge tone={variant.stock === 0 ? "danger" : "warning"}>{stockLabel(variant.stock)}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="اقدام‌های سریع" description="کارهای رایج استودیو">
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              { href: "/admin/homepage", label: "ویرایش بخش‌های صفحهٔ اصلی", icon: Boxes },
              { href: "/admin/media", label: "بارگذاری تصویر کمپین", icon: Plus },
              { href: "/admin/products/new", label: "افزودن محصول", icon: ShoppingCart },
              { href: "/admin/appearance", label: "تنظیم ظاهر سایت", icon: Users },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center gap-2.5 rounded border border-[#eee9df] px-3 py-2.5 text-[0.8rem] transition-colors hover:border-[#c9c2b4] hover:bg-[#faf8f4]"
              >
                <action.icon className="size-3.5 text-[#7b7c76]" />
                {action.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 rounded border border-dashed border-[#ddd7cb] p-3 text-[0.74rem] leading-7 text-[#8a8b84]">
            <p className="text-[#5e605a]">ماژول‌های پایه</p>
            <p className="mt-1">
              زمان‌بندی کارگاه، مالی و گردش کامل موجودی به‌عنوان ماژول‌های آینده در نظر گرفته شده‌اند. موجودی
              فعلی در سطح گونه ثبت می‌شود و گزارش‌ها فقط‌خواندنی هستند.
            </p>
          </div>
        </Section>
      </div>
    </div>
  );
}
