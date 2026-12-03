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

export default async function AdminManufacturingPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [inquiries, counts] = await Promise.all([
    db.inquiry.findMany({
      where: { type: "MANUFACTURING", ...(params.status ? { status: params.status } : {}) },
      orderBy: { createdAt: "desc" },
    }),
    db.inquiry.groupBy({ by: ["status"], where: { type: "MANUFACTURING" }, _count: true }),
  ]);

  const total = counts.reduce((sum, entry) => sum + entry._count, 0);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="تولید"
        title="درخواست‌های تولید"
        description="درخواست‌های تولیدی که از صفحهٔ تولید ثبت شده‌اند، همراه با فایل‌های پیوست."
      />
      <Flash saved={params.saved} error={params.error} />

      <div className="flex flex-wrap items-center gap-2">
        <Link href="/admin/manufacturing" className={`admin-btn ${!params.status ? "admin-btn-primary" : "admin-btn-ghost"}`}>
          همه ({total})
        </Link>
        {["NEW", "REVIEWING", "QUOTED", "WON", "CLOSED"].map((status) => {
          const count = counts.find((entry) => entry.status === status)?._count ?? 0;
          return (
            <Link
              key={status}
              href={`/admin/manufacturing?status=${status}`}
              className={`admin-btn ${params.status === status ? "admin-btn-primary" : "admin-btn-ghost"}`}
            >
              {statusLabels[status]} ({count})
            </Link>
          );
        })}
      </div>

      <Section title="صندوق ورودی" description="برای دیدن خلاصه، تعیین مرحله و ثبت یادداشت داخلی، هر ردیف را باز کنید.">
        <InquiryList inquiries={inquiries} returnTo="/admin/manufacturing" />
      </Section>

      <div className="rounded border border-dashed border-[#ddd7cb] p-4 text-[0.74rem] leading-7 text-[#8a8b84]">
        <p className="text-[#5e605a]">ماژول بعدی: گردش کار تولید</p>
        <p className="mt-1">
          این صندوق ورودی نقطهٔ شروع ماژول تولید است — مشخصات فنی، دور نمونه‌سازی، تخصیص پارچه، مراحل دوخت،
          زمان‌بندی، بهای تمام‌شده و تحویل.
        </p>
      </div>
    </div>
  );
}
