import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Mail, Package, Scissors, Ruler, CalendarClock, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/site/page-header";
import { Reveal } from "@/components/site/reveal";
import { ManufacturingForm } from "@/components/site/manufacturing-form";
import { getSiteSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "تولید هیوا",
  description:
    "تولید کامل پوشاک در آتلیهٔ هیوا: توسعهٔ طراحی، الگوسازی، برش، دوخت، پرداخت و بسته‌بندی. درخواست تولید CMT یا کامل.",
};

const capabilities = [
  {
    icon: Ruler,
    title: "طراحی و توسعه",
    body: "تک‌پک، الگوسازی، درجه‌بندی و مراحل نمونه‌سازی با تیم داخلی ما.",
  },
  {
    icon: Scissors,
    title: "برش",
    body: "پهن‌کردن، علامت‌گذاری و برش برای تیراژهای کوچک و متوسط، با کنترل دقیق مصرف پارچه.",
  },
  {
    icon: Package,
    title: "دوخت",
    body: "یک خط اختصاصی پیراهن و اورشرت، به‌همراه تیلورینگ سبک در همان سالن.",
  },
  {
    icon: ShieldCheck,
    title: "پرداخت و کنترل کیفیت",
    body: "اتو، نخ‌چینی، بازرسی زیر نور روز، برچسب‌زنی و بسته‌بندی آمادهٔ صادرات.",
  },
  {
    icon: CalendarClock,
    title: "برنامه‌ریزی تولید",
    body: "زمان‌بندی بر اساس ظرفیت خط؛ بیش از توان کارگاه سفارش نمی‌پذیریم.",
  },
  {
    icon: Mail,
    title: "شفافیت و پیگیری",
    body: "مسئول تولید مشخص، مراحل مستند و تسویهٔ پارچه برای هر سفارش.",
  },
];

const process = [
  { step: "۰۱", title: "درخواست", body: "نوع لباس، تعداد، مالکیت پارچه و زمان تحویل را بگویید." },
  { step: "۰۲", title: "بررسی", body: "در دو روز کاری امکان‌سنجی، ظرفیت و برآورد قیمت را اعلام می‌کنیم." },
  { step: "۰۳", title: "نمونه", body: "الگو و نمونهٔ اول، با یک مرحله اصلاح." },
  { step: "۰۴", title: "تأیید", body: "تن‌خور و پرداخت تأیید می‌شود؛ سایزبندی و پارچهٔ اصلی قطعی می‌شود." },
  { step: "۰۵", title: "تولید", body: "برش، دوخت و پرداخت در بازهٔ زمانی تعیین‌شده." },
  { step: "۰۶", title: "تحویل", body: "بازرسی نهایی، اتو، بسته‌بندی و ارسال." },
];

export default async function ManufacturingPage() {
  const settings = await getSiteSettings();

  return (
    <>
      <PageHeader
        eyebrow="تولید هیوا"
        title="ما برای دیگران هم تولید می‌کنیم."
        description="کارگاهی فعال با ظرفیت واقعی برای توسعهٔ طراحی، برش، دوخت، پرداخت و بسته‌بندی — برای برندها، فروشگاه‌ها و طراحان."
        imageUrl="/media/workshop-pressing.jpg"
      />

      <section className="section-space">
        <div className="container-hiva grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="text-[0.78rem] text-sage">توانمندی‌ها</p>
            <h2 className="type-h2 mt-4 leading-relaxed">
              یک سالن.
              <br />
              همهٔ مراحل.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-8 text-muted">
              کارگاه ما حول پیراهن ساخته شده است؛ همین باعث می‌شود در یقه، مچ، پلاکت و درزها به‌طور غیرمعمول
              دقیق باشیم. همین نظم برای همکارانی که به شریک تولید قابل بازدید نیاز دارند نیز در دسترس است.
            </p>
            <div className="relative mt-8 aspect-[4/3] overflow-hidden bg-surface">
              <Image
                src="/media/workshop-cutting.jpg"
                alt="برش الگو در کارگاه هیوا"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
              <div>
                <dt className="text-[0.76rem] text-muted">ظرفیت ماهانه</dt>
                <dd className="mt-1">۲٬۴۰۰ عدد</dd>
              </div>
              <div>
                <dt className="text-[0.76rem] text-muted">حداقل سفارش</dt>
                <dd className="mt-1">۵۰ عدد در هر مدل</dd>
              </div>
              <div>
                <dt className="text-[0.76rem] text-muted">زمان نمونه‌سازی</dt>
                <dd className="mt-1">۲ تا ۳ هفته</dd>
              </div>
              <div>
                <dt className="text-[0.76rem] text-muted">زمان تولید</dt>
                <dd className="mt-1">۶ تا ۸ هفته</dd>
              </div>
            </dl>
          </Reveal>

          <div className="lg:col-span-7">
            <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
              {capabilities.map((capability, index) => (
                <Reveal key={capability.title} delay={index * 50}>
                  <div className="border-t border-line pt-5">
                    <capability.icon className="size-5 text-sage" strokeWidth={1.4} />
                    <h3 className="mt-4 text-[0.98rem] font-medium">{capability.title}</h3>
                    <p className="mt-2 text-sm leading-8 text-muted">{capability.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={120} className="mt-12">
              <p className="text-[0.78rem] text-sage">فرایند</p>
              <ol className="mt-5 divide-y divide-line border-y border-line">
                {process.map((item) => (
                  <li key={item.step} className="grid grid-cols-[auto_1fr] gap-5 py-4">
                    <span className="text-[0.78rem] text-sage">{item.step}</span>
                    <div>
                      <h4 className="text-sm font-medium">{item.title}</h4>
                      <p className="mt-1 text-sm leading-7 text-muted">{item.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="enquiry" className="bg-surface scroll-mt-24">
        <div className="container-hiva section-space">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <Reveal>
                <p className="text-[0.78rem] text-sage">درخواست تولید</p>
                <h2 className="type-h2 mt-4">بگویید چه می‌خواهید بسازیم.</h2>
                <p className="mt-4 text-sm leading-8 text-muted">
                  هرچه جزئیات بیشتری بدهید، اولین پاسخ ما کاربردی‌تر است. تصویر مرجع، تک‌پک و مشخصات پارچه
                  همه پذیرفته می‌شود.
                </p>
                <div className="mt-8 space-y-4 border-t border-line pt-6 text-sm">
                  <div>
                    <p className="text-[0.76rem] text-muted">دفتر تولید</p>
                    <a
                      href={`mailto:${settings.manufacturingEmail}`}
                      className="mt-1 block text-ink underline underline-offset-4"
                      dir="ltr"
                    >
                      {settings.manufacturingEmail}
                    </a>
                  </div>
                  <div>
                    <p className="text-[0.76rem] text-muted">کارگاه</p>
                    <p className="mt-1 leading-7 text-muted">{settings.address}</p>
                  </div>
                  <div>
                    <p className="text-[0.76rem] text-muted">زمان پاسخ</p>
                    <p className="mt-1 text-muted">حداکثر دو روز کاری</p>
                  </div>
                </div>
              </Reveal>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <Reveal delay={80}>
                <div className="border border-line bg-ivory p-6 sm:p-8">
                  <ManufacturingForm />
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="container-hiva py-14">
        <div className="flex flex-col items-start justify-between gap-6 border-t border-line pt-8 sm:flex-row sm:items-center">
          <p className="max-w-lg text-xl leading-relaxed">
            می‌خواهید مجموعهٔ هیوا را عرضه کنید، نه اینکه با ما تولید کنید؟
          </p>
          <Link href="/wholesale" className="btn btn-outline shrink-0">
            عمده‌فروشی و همکاری
          </Link>
        </div>
      </section>
    </>
  );
}
