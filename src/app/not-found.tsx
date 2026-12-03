import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-ivory px-6 text-center" dir="rtl" lang="fa">
      <p className="text-[0.78rem] text-sage">۴۰۴ — پیدا نشد</p>
      <h1 className="type-h2 mt-5">این صفحه بریده شده است.</h1>
      <p className="mt-4 max-w-sm text-sm leading-8 text-muted">
        صفحه‌ای که دنبالش هستید جابه‌جا شده یا این قطعه تمام شده است.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          بازگشت به خانه
        </Link>
        <Link href="/shop" className="btn btn-outline">
          دیدن مجموعه
        </Link>
      </div>
    </div>
  );
}
