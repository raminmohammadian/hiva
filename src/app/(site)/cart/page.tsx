import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, X } from "lucide-react";
import { getCart } from "@/lib/cart";
import { removeCartLine, updateCartLine } from "@/server/actions/cart";
import { PageHeader } from "@/components/site/page-header";
import { formatMoney, toFaDigits } from "@/lib/utils";

export const metadata: Metadata = { title: "سبد خرید" };

export default async function CartPage() {
  const cart = await getCart();
  const remaining = Math.max(0, cart.freeShippingThresholdToman - cart.subtotalToman);
  const progress = Math.min(100, Math.round((cart.subtotalToman / cart.freeShippingThresholdToman) * 100));

  return (
    <>
      <PageHeader eyebrow="انتخاب شما" title="سبد خرید" compact />

      <section className="container-hiva py-10 lg:py-14">
        {cart.items.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-2xl leading-relaxed">سبد شما خالی است.</p>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-muted">
              با یک پیراهن شروع کنید — مجموعهٔ آتلیه در شمارگان محدود تولید می‌شود.
            </p>
            <Link href="/shop" className="btn btn-primary mt-7">
              دیدن مجموعه
            </Link>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
            <div>
              <div className="border-t border-line">
                {cart.items.map((item) => (
                  <div
                    key={item.variantId}
                    className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-line py-5 sm:grid-cols-[7rem_1fr_auto] sm:gap-6"
                  >
                    <Link href={`/product/${item.slug}`} className="relative aspect-[4/5] overflow-hidden bg-surface">
                      <Image src={item.imageUrl} alt={item.name} fill sizes="112px" className="object-cover" />
                    </Link>

                    <div className="flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <Link href={`/product/${item.slug}`} className="text-lg leading-snug hover:underline underline-offset-4">
                            {item.name}
                          </Link>
                          <p className="shrink-0 text-sm sm:hidden">{formatMoney(item.lineTotalToman, cart.currency)}</p>
                        </div>
                        <p className="mt-1 text-xs text-muted">
                          {item.color} · سایز {item.size}
                        </p>
                        <p className="mt-1 text-xs text-muted">{formatMoney(item.unitPriceToman, cart.currency)} برای هر عدد</p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-4">
                        <form action={updateCartLine} className="flex items-center border border-line">
                          <button
                            type="submit"
                            name="quantity"
                            value={Math.max(1, item.quantity - 1)}
                            className="flex size-9 items-center justify-center text-muted transition-colors hover:text-ink"
                            aria-label="کاهش تعداد"
                          >
                            −
                          </button>
                          <input type="hidden" name="variantId" value={item.variantId} />
                          <span className="w-8 text-center text-sm" aria-live="polite">
                            {toFaDigits(item.quantity)}
                          </span>
                          <button
                            type="submit"
                            name="quantity"
                            value={Math.min(item.stock, item.quantity + 1)}
                            className="flex size-9 items-center justify-center text-muted transition-colors hover:text-ink"
                            aria-label="افزایش تعداد"
                          >
                            +
                          </button>
                        </form>
                        <form action={removeCartLine}>
                          <input type="hidden" name="variantId" value={item.variantId} />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1 text-[0.76rem] text-muted hover:text-ink"
                          >
                            <X className="size-3.5" /> حذف
                          </button>
                        </form>
                      </div>
                    </div>

                    <p className="hidden text-sm sm:block">{formatMoney(item.lineTotalToman, cart.currency)}</p>
                  </div>
                ))}
              </div>
              <Link href="/shop" className="link-underline mt-8 inline-flex text-ink">
                ادامهٔ خرید
              </Link>
            </div>

            <aside className="h-fit border border-line bg-surface p-6 lg:sticky lg:top-28">
              <h2 className="text-sm font-medium">خلاصهٔ سفارش</h2>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">جمع قطعات</dt>
                  <dd>{formatMoney(cart.subtotalToman, cart.currency)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">ارسال</dt>
                  <dd>{cart.shippingToman === 0 ? "رایگان" : formatMoney(cart.shippingToman, cart.currency)}</dd>
                </div>
                <div className="flex justify-between border-t border-line pt-3 text-base">
                  <dt>مبلغ کل</dt>
                  <dd>{formatMoney(cart.totalToman, cart.currency)}</dd>
                </div>
              </dl>

              <div className="mt-5">
                <div className="h-px w-full bg-line">
                  <div className="h-px bg-sage transition-all" style={{ width: `${progress}%` }} />
                </div>
                <p className="mt-2 text-[0.76rem] leading-6 text-muted">
                  {remaining > 0
                    ? `${formatMoney(remaining, cart.currency)} تا ارسال رایگان`
                    : "ارسال رایگان برای این سفارش"}
                </p>
              </div>

              <Link href="/checkout" className="btn btn-primary mt-6 w-full">
                تکمیل سفارش <ArrowLeft className="size-4" />
              </Link>
              <p className="mt-3 text-center text-[0.74rem] leading-6 text-muted">
                در این نسخهٔ اولیه پرداخت آنلاین انجام نمی‌شود. سفارش ثبت و توسط آتلیه تأیید می‌شود.
              </p>
            </aside>
          </div>
        )}
      </section>
    </>
  );
}
