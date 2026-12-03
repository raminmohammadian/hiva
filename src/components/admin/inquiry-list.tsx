import Image from "next/image";
import { updateInquiry } from "@/server/actions/admin-commerce";
import { Badge } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

type Inquiry = {
  id: string;
  reference: string;
  type: string;
  name: string;
  businessName: string | null;
  email: string;
  phone: string | null;
  country: string | null;
  cooperationType: string | null;
  productType: string | null;
  quantity: string | null;
  fabricOwnership: string | null;
  message: string;
  notes: string | null;
  attachmentUrl: string | null;
  status: string;
  adminNote: string | null;
  createdAt: Date;
};

const statusTone: Record<string, "neutral" | "success" | "warning" | "info" | "danger"> = {
  NEW: "warning",
  REVIEWING: "info",
  QUOTED: "info",
  WON: "success",
  CLOSED: "neutral",
};

const statusLabels: Record<string, string> = {
  NEW: "جدید",
  REVIEWING: "در بررسی",
  QUOTED: "قیمت اعلام‌شده",
  WON: "تبدیل‌شده",
  CLOSED: "بسته",
};

const typeLabels: Record<string, string> = {
  MANUFACTURING: "تولید",
  WHOLESALE: "عمده‌فروشی",
  CONTACT: "تماس",
};

export function InquiryList({ inquiries, returnTo }: { inquiries: Inquiry[]; returnTo: string }) {
  if (inquiries.length === 0) {
    return <p className="py-8 text-center text-[0.8rem] text-[#8a8b84]">هنوز درخواستی در این صندوق نیست.</p>;
  }

  return (
    <ul className="divide-y divide-[#f0ece3]">
      {inquiries.map((inquiry) => (
        <li key={inquiry.id} className="py-3">
          <details>
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-3">
                <Badge tone={statusTone[inquiry.status] ?? "neutral"}>{statusLabels[inquiry.status] ?? inquiry.status}</Badge>
                <div className="min-w-0">
                  <p className="truncate text-[0.82rem]">
                    {inquiry.businessName ? `${inquiry.businessName} — ` : ""}
                    {inquiry.name}
                  </p>
                  <p className="truncate text-[0.68rem] text-[#8a8b84]">
                    {inquiry.reference} · {inquiry.productType ?? "عمومی"} · {inquiry.quantity ?? "تعداد نامشخص"} ·{" "}
                    {formatDateTime(inquiry.createdAt)}
                  </p>
                </div>
              </div>
              <span className="text-[0.68rem] text-[#8a8b84]">بررسی</span>
            </summary>

            <div className="mt-3 grid gap-4 rounded bg-[#faf8f4] p-3 lg:grid-cols-[1fr_16rem]">
              <div className="space-y-3">
                <div className="grid gap-2 text-[0.76rem] sm:grid-cols-2">
                  <p>
                    <span className="text-[#8a8b84]">تماس:</span>{" "}
                    <a href={`mailto:${inquiry.email}`} className="underline underline-offset-4" dir="ltr">
                      {inquiry.email}
                    </a>
                  </p>
                  <p>
                    <span className="text-[#8a8b84]">تلفن:</span> <span dir="ltr">{inquiry.phone ?? "—"}</span>
                  </p>
                  <p>
                    <span className="text-[#8a8b84]">کشور:</span> {inquiry.country ?? "—"}
                  </p>
                  <p>
                    <span className="text-[#8a8b84]">نوع همکاری:</span> {inquiry.cooperationType ?? "—"}
                  </p>
                  <p>
                    <span className="text-[#8a8b84]">پارچه:</span> {inquiry.fabricOwnership ?? "—"}
                  </p>
                  <p>
                    <span className="text-[#8a8b84]">نوع درخواست:</span> {typeLabels[inquiry.type] ?? inquiry.type}
                  </p>
                </div>
                <div>
                  <p className="admin-label">خلاصهٔ درخواست</p>
                  <p className="whitespace-pre-line text-[0.78rem] leading-7 text-[#4f534c]">{inquiry.message}</p>
                </div>
                {inquiry.notes ? (
                  <div>
                    <p className="admin-label">یادداشت مشتری</p>
                    <p className="whitespace-pre-line text-[0.76rem] text-[#6f726b]">{inquiry.notes}</p>
                  </div>
                ) : null}
                {inquiry.attachmentUrl ? (
                  <a href={inquiry.attachmentUrl} target="_blank" rel="noreferrer" className="inline-block">
                    <span className="relative block size-24 overflow-hidden border border-[#ddd7cb]">
                      <Image src={inquiry.attachmentUrl} alt="فایل پیوست" fill sizes="96px" className="object-cover" />
                    </span>
                    <span className="mt-1 block text-[0.66rem] text-[#6f726b] underline underline-offset-4">باز کردن پیوست</span>
                  </a>
                ) : null}
              </div>

              <form action={updateInquiry} className="space-y-2">
                <input type="hidden" name="id" value={inquiry.id} />
                <input type="hidden" name="returnTo" value={returnTo} />
                <div>
                  <label className="admin-label">مرحلهٔ پیگیری</label>
                  <select name="status" defaultValue={inquiry.status} className="admin-input">
                    <option value="NEW">جدید</option>
                    <option value="REVIEWING">در بررسی</option>
                    <option value="QUOTED">قیمت اعلام‌شده</option>
                    <option value="WON">تبدیل‌شده</option>
                    <option value="CLOSED">بسته</option>
                  </select>
                </div>
                <div>
                  <label className="admin-label">یادداشت داخلی</label>
                  <textarea name="adminNote" defaultValue={inquiry.adminNote ?? ""} rows={4} className="admin-input" />
                </div>
                <button type="submit" className="admin-btn admin-btn-primary w-full">
                  ذخیرهٔ درخواست
                </button>
                <a
                  href={`mailto:${inquiry.email}?subject=HIVA — ${inquiry.reference}`}
                  className="admin-btn admin-btn-ghost w-full"
                >
                  پاسخ با ایمیل
                </a>
              </form>
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
