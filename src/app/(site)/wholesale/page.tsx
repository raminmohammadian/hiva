import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/site/page-header";
import { Reveal } from "@/components/site/reveal";
import { WholesaleForm } from "@/components/site/wholesale-form";
import { getSiteSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "عمده‌فروشی و همکاری",
  description:
    "عرضهٔ مجموعهٔ هیوا. شرایط عمده‌فروشی، حداقل سفارش و فرم درخواست همکاری برای فروشگاه‌ها و مفهوم‌استورها.",
};

const terms = [
  { label: "سفارش آغازین", value: "۲۴ عدد در هر مدل" },
  { label: "حاشیهٔ پیشنهادی", value: "۲٫۳ برابر قیمت خرده" },
  { label: "پرداخت", value: "۵۰٪ هنگام سفارش، ۵۰٪ پیش از ارسال" },
  { label: "زمان تولید", value: "۴ تا ۶ هفته از تأیید" },
  { label: "ارسال", value: "تحویل از آتلیه یا هماهنگی حمل" },
  { label: "انحصار", value: "بر اساس شهر، بررسی می‌شود" },
];

export default async function WholesalePage() {
  const settings = await getSiteSettings();

  return (
    <>
      <PageHeader
        eyebrow="عمده‌فروشی و همکاری"
        title="هیوا را عرضه کنید."
        description="برنامه‌ای کوچک و سنجیده برای فروشگاه‌هایی که تفاوت را در یقه می‌بینند."
        imageUrl="/media/editorial-still.jpg"
      />

      <section className="section-space">
        <div className="container-hiva grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="text-[0.78rem] text-sage">چرا هیوا</p>
              <h2 className="type-h2 mt-4">تولید زیر یک سقف، عرضه در چند فروشگاه.</h2>
              <div className="mt-6 space-y-4 text-sm leading-8 text-muted">
                <p>
                  توزیع را عمداً محدود نگه می‌داریم. هر فروشگاه مجموعهٔ کامل، روایت پارچه برای گفتن کنار
                  رَک و دسترسی مستقیم به آتلیه برای اصلاح و تعویض دریافت می‌کند.
                </p>
                <p>
                  در این نسخهٔ اولیه عمده‌فروشی شخصی انجام می‌شود: درخواست را ثبت کنید، تناسب با فروشگاه
                  شما را بررسی می‌کنیم و سپس لیست قیمت و شرایط تجاری پس از تأیید ارسال می‌شود.
                </p>
              </div>
              <div className="mt-8 border border-line bg-surface p-5">
                <p className="text-[0.76rem] text-muted">نکات همکاری</p>
                <ul className="mt-3 space-y-2 text-sm leading-7">
                  <li>· لیست قیمت و کارت پارچه در اختیار شما</li>
                  <li>· آموزش تیم فروش دربارهٔ تن‌خور و نگهداری</li>
                  <li>· امکان تعویض کالای فروش‌نرفته در فصل اول</li>
                  <li>· دسترسی به آتلیه برای تعمیر و اصلاح</li>
                </ul>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <dl className="divide-y divide-line border-y border-line">
                {terms.map((term) => (
                  <div key={term.label} className="flex items-baseline justify-between gap-6 py-4 text-sm">
                    <dt className="text-[0.78rem] text-muted">{term.label}</dt>
                    <dd className="text-left">{term.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs leading-7 text-muted">
                شرایط بالا برای نسخهٔ اولیه تقریبی است و برای هر همکاری جداگانه نهایی می‌شود.
              </p>
            </Reveal>

            <Reveal delay={80} className="mt-10 border border-line bg-ivory p-6 sm:p-8">
              <p className="text-[0.78rem] text-sage">درخواست همکاری</p>
              <h2 className="type-h3 mt-3">درخواست حساب عمده‌فروشی</h2>
              <p className="mt-2 text-sm leading-7 text-muted">
                یا مستقیم به{" "}
                <a href={`mailto:${settings.wholesaleEmail}`} className="text-ink underline underline-offset-4" dir="ltr">
                  {settings.wholesaleEmail}
                </a>{" "}
                بنویسید.
              </p>
              <div className="mt-6">
                <WholesaleForm />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="container-hiva flex flex-col items-start justify-between gap-6 py-10 sm:flex-row sm:items-center">
          <p className="max-w-lg text-sm leading-8 text-muted">
            می‌خواهید برند خودتان را تولید کنید، نه اینکه برند ما را عرضه کنید؟ همان آتلیه از ۵۰ عدد در هر
            مدل تولید قراردادی انجام می‌دهد.
          </p>
          <Link href="/manufacturing" className="btn btn-primary shrink-0">
            خدمات تولید
          </Link>
        </div>
      </section>
    </>
  );
}
