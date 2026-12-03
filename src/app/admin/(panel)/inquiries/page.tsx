import Link from "next/link";
import { db } from "@/lib/db";
import { AdminPageHeader, Flash, Section } from "@/components/admin/ui";
import { InquiryList } from "@/components/admin/inquiry-list";

type SearchParams = Promise<{ saved?: string; error?: string; status?: string }>;

const statusLabels: Record<string, string> = {
  NEW: "جدید",
  REVIEWING: "در بررسی",
  QUOTED: "قیمت اعلام‌شده",
  WON: "تبدیل‌شده",
  CLOSED: "بسته",
};

export default async function AdminWholesalePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [inquiries, counts] = await Promise.all([
    db.inquiry.findMany({
      where: { type: "WHOLESALE", ...(params.status ? { status: params.status } : {}) },
      orderBy: { createdAt: "desc" },
    }),
    db.inquiry.groupBy({ by: ["status"], where: { type: "WHOLESALE" }, _count: true }),
  ]);
  const total = counts.reduce((sum, entry) => sum + entry._count, 0);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="فروش"
        title="عمده‌فروشی و همکاری"
        description="درخواست‌های فروشگاه‌ها و فروشندگان. تأیید، پله‌های قیمت و سفارش عمده در ماژول بعدی فروش اضافه می‌شوند."
      />
      <Flash saved={params.saved} error={params.error} />

      <div className="flex flex-wrap items-center gap-2">
        <Link href="/admin/inquiries" className={`admin-btn ${!params.status ? "admin-btn-primary" : "admin-btn-ghost"}`}>
          همه ({total})
        </Link>
        {["NEW", "REVIEWING", "QUOTED", "WON", "CLOSED"].map((status) => {
          const count = counts.find((entry) => entry.status === status)?._count ?? 0;
          return (
            <Link
              key={status}
              href={`/admin/inquiries?status=${status}`}
              className={`admin-btn ${params.status === status ? "admin-btn-primary" : "admin-btn-ghost"}`}
            >
              {statusLabels[status]} ({count})
            </Link>
          );
        })}
      </div>

      <Section title="درخواست‌های عمده" description="برای بررسی و به‌روزرسانی مرحله، هر ردیف را باز کنید.">
        <InquiryList inquiries={inquiries} returnTo="/admin/inquiries" />
      </Section>

      <Section title="پیام‌های تماس عمومی" description="پیام‌هایی که از صفحهٔ تماس ارسال شده‌اند.">
        <InquiryList
          inquiries={await db.inquiry.findMany({ where: { type: "CONTACT" }, orderBy: { createdAt: "desc" } })}
          returnTo="/admin/inquiries"
        />
      </Section>
    </div>
  );
}
