import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { RegisterForm } from "@/components/site/auth-forms";

export const metadata: Metadata = { title: "ساخت حساب" };

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect("/account");

  return (
    <section className="container-hiva py-16 lg:py-24">
      <div className="mx-auto grid max-w-4xl gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="text-[0.78rem] text-sage">مشتری تازه</p>
          <h1 className="type-h2 mt-4">
            حسابی برای
            <br />
            سال‌های آینده.
          </h1>
          <p className="mt-4 text-sm leading-8 text-muted">
            حساب کاربری ما ساده است: اطلاعات شما، سفارش‌هایتان و سابقهٔ اصلاح‌هایی که در آتلیه انجام داده‌ایم.
          </p>
        </div>
        <div className="border border-line bg-surface p-6 sm:p-8">
          <RegisterForm />
        </div>
      </div>
    </section>
  );
}
