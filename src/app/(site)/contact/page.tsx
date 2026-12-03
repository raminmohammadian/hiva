import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/site/page-header";
import { Reveal } from "@/components/site/reveal";
import { ContactForm } from "@/components/site/contact-form";
import { getSiteSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "تماس",
  description: "تماس با آتلیهٔ هیوا دربارهٔ محصول، سفارش، وقت بازدید یا تولید.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <>
      <PageHeader
        eyebrow="تماس"
        title="برای آتلیه بنویسید."
        description="پرسش دربارهٔ محصول، پیگیری سفارش، وقت بازدید و رسانه — یک صندوق، پاسخ از سوی کسانی که لباس را می‌سازند."
      />

      <section className="container-hiva py-12 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <Reveal>
              <div className="border border-line bg-surface p-6 sm:p-8">
                <ContactForm />
              </div>
            </Reveal>
          </div>

          <aside className="lg:col-span-4 lg:col-start-9">
            <Reveal delay={80}>
              <div className="space-y-7">
                <div>
                  <p className="text-[0.76rem] text-muted">آتلیه</p>
                  <p className="mt-2 text-sm leading-8">{settings.address}</p>
                </div>
                <div>
                  <p className="text-[0.76rem] text-muted">ایمیل</p>
                  <ul className="mt-2 space-y-2 text-sm leading-7">
                    <li>
                      <a href={`mailto:${settings.contactEmail}`} className="underline underline-offset-4 hover:text-sage" dir="ltr">
                        {settings.contactEmail}
                      </a>{" "}
                      <span className="text-muted">— عمومی</span>
                    </li>
                    <li>
                      <a
                        href={`mailto:${settings.manufacturingEmail}`}
                        className="underline underline-offset-4 hover:text-sage"
                        dir="ltr"
                      >
                        {settings.manufacturingEmail}
                      </a>{" "}
                      <span className="text-muted">— تولید</span>
                    </li>
                    <li>
                      <a href={`mailto:${settings.wholesaleEmail}`} className="underline underline-offset-4 hover:text-sage" dir="ltr">
                        {settings.wholesaleEmail}
                      </a>{" "}
                      <span className="text-muted">— عمده‌فروشی</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <p className="text-[0.76rem] text-muted">تلفن</p>
                  <p className="mt-2 text-sm">{settings.contactPhone}</p>
                </div>
                <div>
                  <p className="text-[0.76rem] text-muted">ساعت کاری</p>
                  <p className="mt-2 text-sm leading-8">
                    شنبه تا چهارشنبه، ۹ تا ۱۸
                    <br />
                    پنجشنبه با وقت قبلی
                  </p>
                </div>
                <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                  <Image
                    src="/media/atelier.jpg"
                    alt="داخل آتلیهٔ هیوا"
                    fill
                    sizes="(min-width: 1024px) 30vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="border-t border-line pt-5 text-sm">
                  <p className="text-muted">با ما تولید می‌کنید؟</p>
                  <Link href="/manufacturing#enquiry" className="link-underline mt-2 inline-flex text-ink">
                    فرم تولید را پر کنید
                  </Link>
                </div>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>
    </>
  );
}
