import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { LoginForm } from "@/components/site/auth-forms";

export const metadata: Metadata = { title: "ورود" };

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect("/account");

  return (
    <section className="container-hiva py-16 lg:py-24">
      <div className="mx-auto grid max-w-4xl gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="text-[0.78rem] text-sage">حساب کاربری</p>
          <h1 className="type-h2 mt-4">خوش آمدید.</h1>
          <p className="mt-4 text-sm leading-8 text-muted">
            وارد شوید تا سفارش‌هایتان را دنبال کنید، نشانی تحویل را نگه دارید و پیش از دیگران از عرضهٔ
            قطعات تازهٔ آتلیه باخبر شوید.
          </p>
          <div className="mt-8 hidden border-t border-line pt-6 text-sm leading-8 text-muted lg:block">
            <p>
              مشتریان تجاری می‌توانند{" "}
              <Link href="/wholesale" className="text-ink underline underline-offset-4">
                درخواست حساب عمده‌فروشی
              </Link>{" "}
              بدهند.
            </p>
          </div>
        </div>
        <div className="border border-line bg-surface p-6 sm:p-8">
          <LoginForm />
        </div>
      </div>
    </section>
  );
}
