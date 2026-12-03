import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "ورود به پنل",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const user = await requireAdmin();
  if (user) redirect("/admin");

  return (
    <div className="admin-body flex min-h-svh items-center justify-center bg-[#f4f1e9] px-4 py-12" dir="rtl" lang="fa">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="admin-brand text-[1.4rem] tracking-[0.34em]" style={{ letterSpacing: "0.34em" }} dir="ltr">
            HIVA
          </p>
          <p className="mt-2 text-[0.72rem] text-[#8a8b84]">پنل مدیریت</p>
        </div>
        <div className="admin-card p-6 sm:p-7">
          <h1 className="text-[1.05rem]">ورود</h1>
          <p className="mt-1 text-[0.8rem] text-[#8a8b84]">دسترسی محدود به تیم و مدیران هیوا.</p>
          <div className="mt-6">
            <AdminLoginForm />
          </div>
        </div>
        <p className="mt-6 text-center text-[0.74rem] leading-7 text-[#9a9b94]">
          فقط افراد مجاز. همهٔ ورودها به نام حساب شما ثبت می‌شود.
        </p>
      </div>
    </div>
  );
}
