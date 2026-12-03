import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCart } from "@/lib/cart";
import { getSessionUser } from "@/lib/auth";
import { CheckoutForm } from "@/components/site/checkout-form";
import { PageHeader } from "@/components/site/page-header";
import { formatMoney, toFaDigits } from "@/lib/utils";

export const metadata: Metadata = { title: "تکمیل سفارش" };

export default async function CheckoutPage() {
  const [cart, user] = await Promise.all([getCart(), getSessionUser()]);
  if (cart.items.length === 0) redirect("/cart");

  return (
    <>
      <PageHeader eyebrow="تکمیل سفارش" title="سفارش خود را نهایی کنید" compact />
      <section className="container-hiva py-10 lg:py-14">
        <div className="grid gap-12 lg:grid-cols-[1fr_23rem] lg:gap-16">
          <div>
            <CheckoutForm
              defaults={{
                customerName: user?.name ?? "",
                email: user?.email ?? "",
                phone: "",
                company: "",
                country: "ایران",
              }}
            />
          </div>

          <aside className="h-fit border border-line bg-surface p-6 lg:sticky lg:top-28">
            <h2 className="text-sm font-medium">سفارش شما</h2>
            <ul className="mt-5 space-y-4">
              {cart.items.map((item) => (
                <li key={item.variantId} className="flex gap-3">
                  <div className="relative size-16 shrink-0 overflow-hidden bg-ivory">
                    <Image src={item.imageUrl} alt={item.name} fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{item.name}</p>
                    <p className="text-[0.74rem] text-muted">
                      {item.color} · {item.size} · {toFaDigits(item.quantity)} عدد
                    </p>
                  </div>
                  <p className="text-sm">{formatMoney(item.lineTotalToman, cart.currency)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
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
            <Link href="/cart" className="link-underline mt-6 inline-flex text-ink">
              ویرایش سبد
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
