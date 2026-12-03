import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { PageHeader } from "@/components/site/page-header";
import { Reveal } from "@/components/site/reveal";

export const metadata: Metadata = {
  title: "دربارهٔ خانه",
  description:
    "هیوا خانه‌ای پوشاک با کارگاهی در مرکز آن است؛ طراحی، برش، دوخت و پرداخت زیر یک سقف.",
};

const principles = [
  {
    number: "۰۱",
    title: "یک سقف، یک استاندارد",
    body: "طراحی، الگو، برش، دوخت، پرداخت و اتو در یک ساختمان انجام می‌شود. هیچ مرحله‌ای بی‌صدا به بیرون سپرده نمی‌شود.",
  },
  {
    number: "۰۲",
    title: "کمتر، بهتر",
    body: "مجموعه‌های کوچک عرضه می‌کنیم و تا وقتی درست باشند تولیدشان را ادامه می‌دهیم؛ نه چرخهٔ فصل‌به‌فصل بی‌دلیل.",
  },
  {
    number: "۰۳",
    title: "پارچه با دلیل",
    body: "پنبهٔ الیاف‌بلند، کتان اروپایی و مخلوط‌های پشمی را برای اینکه چگونه پیر می‌شوند انتخاب می‌کنیم، نه برای عکس روز اول.",
  },
  {
    number: "۰۴",
    title: "تعمیر، به‌عنوان پیش‌فرض",
    body: "هر پیراهن هیوا می‌تواند برای تعمیر به آتلیه برگردد. ترجیح می‌دهیم درزی را بدوزیم تا اینکه جایگزینی بفروشیم.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="خانهٔ هیوا"
        title="کارگاهی با یک نام."
        description="هیوا پوشاک مردانه طراحی و تولید می‌کند. آتلیه دکور نیست؛ خودِ کسب‌وکار است."
        imageUrl="/media/atelier.jpg"
      />

      <section className="section-space">
        <div className="container-hiva grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="text-[0.78rem] text-sage">جایگاه ما</p>
              <h2 className="type-h3 mt-4 leading-relaxed">
                پیش از هر چیز سازنده‌ایم،
                <br /> بعد یک برند.
              </h2>
            </Reveal>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <Reveal delay={80}>
              <div className="space-y-5 text-[0.95rem] leading-9 text-muted">
                <p>
                  هیوا در سال ۱۳۹۸ با یک میز برش، دو چرخ صنعتی و این باور آغاز شد که پیراهن دقیق‌ترین قطعهٔ
                  کمد یک مرد است. یک میلی‌متر در یقه، تن‌خور کل لباس را تغییر می‌دهد.
                </p>
                <p>
                  کارگاه را نگه داشتیم و برند را دورش ساختیم. همین ترتیب اهمیت دارد: می‌توانیم پارچه‌ای را
                  توسعه دهیم، اولین نمونه را ببریم، الگو را اصلاح کنیم و لباس نهایی را اتو کنیم، بدون آنکه
                  کار به دست واسطه‌ای بیفتد.
                </p>
                <p>
                  و می‌توانیم برای دیگران هم تولید کنیم. در کنار مجموعهٔ هیوا، آتلیه برای برندها، فروشگاه‌ها
                  و طراحانی که می‌خواهند بدانند لباسشان کجا و چگونه ساخته می‌شود، تولید می‌کند.
                </p>
              </div>
            </Reveal>
            <Reveal delay={140}>
              <div className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-8 sm:grid-cols-4">
                {[
                  { value: "۱۳۹۸", label: "تأسیس آتلیه" },
                  { value: "۶", label: "مدل پیراهن پایه" },
                  { value: "۲٬۴۰۰", label: "ظرفیت ماهانه" },
                  { value: "۱۰۰٪", label: "ساخت در آتلیه" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="text-3xl leading-none">{stat.value}</p>
                    <p className="mt-2 text-[0.76rem] leading-6 text-muted">{stat.label}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-surface">
        <div className="container-hiva section-space">
          <Reveal>
            <p className="text-[0.78rem] text-sage">اصول</p>
            <h2 className="type-h2 mt-4 max-w-2xl">چگونه کار می‌کنیم، ساده و روشن.</h2>
          </Reveal>
          <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2">
            {principles.map((principle, index) => (
              <Reveal key={principle.number} delay={index * 70}>
                <div className="border-t border-line pt-5">
                  <span className="text-[0.78rem] text-sage">{principle.number}</span>
                  <h3 className="mt-3 text-2xl leading-snug">{principle.title}</h3>
                  <p className="mt-2 max-w-sm text-sm leading-8 text-muted">{principle.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-hiva section-space">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { src: "/media/workshop-cutting.jpg", alt: "برش الگو روی میز کارگاه", tall: false },
            { src: "/media/craft-stitch.jpg", alt: "دوخت تک‌سوزنه در جریان", tall: true },
            { src: "/media/workshop-pressing.jpg", alt: "اتوی پیراهن‌های آماده در آتلیه", tall: false },
          ].map((image, index) => (
            <Reveal key={image.src} delay={index * 70} className={image.tall ? "sm:mt-10" : ""}>
              <div className="relative aspect-[4/5] overflow-hidden bg-surface">
                <Image src={image.src} alt={image.alt} fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-14 flex flex-col items-start justify-between gap-6 border-t border-line pt-8 sm:flex-row sm:items-end">
          <div>
            <h2 className="type-h3">کارگاه را از نزدیک ببینید.</h2>
            <p className="mt-3 max-w-md text-sm leading-8 text-muted">
              بازدید آتلیه با وقت قبلی انجام می‌شود. تمام مسیر را نشان می‌دهیم، از الگو تا اتو، و همان‌جا
              اندازه می‌گیریم.
            </p>
          </div>
          <Link href="/contact" className="btn btn-outline shrink-0">
            هماهنگی بازدید <ArrowUpLeft className="size-4" />
          </Link>
        </Reveal>
      </section>
    </>
  );
}
