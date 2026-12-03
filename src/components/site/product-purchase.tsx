"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { Check, ShoppingBag } from "lucide-react";
import { addToCart } from "@/server/actions/cart";
import { idleState } from "@/lib/action-types";
import { formatMoney, cx, toFaDigits } from "@/lib/utils";
import { SubmitButton } from "@/components/ui/submit-button";

type Variant = {
  id: string;
  size: string;
  color: string;
  colorHex: string | null;
  stock: number;
};

export function ProductPurchase({
  variants,
  priceToman,
  currency,
  productName,
  wholesalePriceToman,
  moq,
}: {
  variants: Variant[];
  priceToman: number;
  currency: string;
  productName: string;
  wholesalePriceToman: number | null;
  moq: number | null;
}) {
  const colors = useMemo(() => {
    const map = new Map<string, string | null>();
    variants.forEach((variant) => map.set(variant.color, variant.colorHex));
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [variants]);

  const [color, setColor] = useState(colors[0]?.name ?? "");
  const sizesForColor = variants.filter((variant) => variant.color === color);
  const [variantId, setVariantId] = useState<string>(
    sizesForColor.find((variant) => variant.stock > 0)?.id ?? sizesForColor[0]?.id ?? "",
  );
  const [state, formAction] = useActionState(addToCart, idleState);

  const selected = variants.find((variant) => variant.id === variantId);
  const soldOut = !selected || selected.stock < 1;

  const pickColor = (name: string) => {
    setColor(name);
    const options = variants.filter((variant) => variant.color === name);
    setVariantId(options.find((variant) => variant.stock > 0)?.id ?? options[0]?.id ?? "");
  };

  return (
    <div className="mt-7">
      <div className="flex flex-wrap items-baseline gap-3">
        <p className="text-lg">{formatMoney(priceToman, currency)}</p>
        <span className="text-[0.74rem] text-muted">مالیات هنگام ثبت سفارش محاسبه می‌شود</span>
      </div>

      {colors.length > 1 ? (
        <div className="mt-7">
          <p className="field-label">رنگ — {color}</p>
          <div className="flex flex-wrap gap-2.5">
            {colors.map((option) => (
              <button
                key={option.name}
                type="button"
                onClick={() => pickColor(option.name)}
                aria-label={option.name}
                aria-pressed={color === option.name}
                className={cx(
                  "flex size-9 items-center justify-center rounded-full border transition-all",
                  color === option.name ? "border-ink" : "border-line hover:border-muted",
                )}
              >
                <span
                  className="size-6 rounded-full border border-black/5"
                  style={{ backgroundColor: option.hex ?? "#ccc" }}
                />
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <p className="field-label mb-0">سایز</p>
          <Link href="/pages/size-guide" className="text-[0.76rem] text-muted underline-offset-4 hover:underline">
            راهنمای سایز
          </Link>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
          {sizesForColor.map((variant) => (
            <button
              key={variant.id}
              type="button"
              onClick={() => setVariantId(variant.id)}
              disabled={variant.stock < 1}
              aria-pressed={variantId === variant.id}
              className={cx(
                "relative min-h-11 border text-sm transition-colors",
                variantId === variant.id ? "border-ink bg-ink text-ivory" : "border-line text-ink hover:border-ink",
                variant.stock < 1 && "cursor-not-allowed text-muted/50 line-through hover:border-line",
              )}
            >
              {variant.size}
            </button>
          ))}
        </div>
        {selected ? (
          <p className="mt-2 text-[0.78rem] leading-6 text-muted">
            {selected.stock < 1
              ? "این سایز تمام شده است؛ برای اطلاع از شارژ مجدد به ما بنویسید."
              : selected.stock <= 3
                ? `فقط ${toFaDigits(selected.stock)} عدد در این سایز`
                : `${toFaDigits(selected.stock)} عدد موجود`}
          </p>
        ) : null}
      </div>

      <form action={formAction} className="mt-7">
        <input type="hidden" name="variantId" value={variantId} />
        <input type="hidden" name="quantity" value={1} />
        <SubmitButton className="btn btn-primary w-full" pendingLabel="در حال افزودن…">
          <ShoppingBag className="size-4" aria-hidden />
          {soldOut ? "ناموجود" : `افزودن به سبد — ${productName}`}
        </SubmitButton>
      </form>

      {state.status !== "idle" ? (
        <div
          role="status"
          className={cx(
            "mt-3 flex items-start gap-2 border px-3 py-2.5 text-[0.8rem] leading-6",
            state.status === "success"
              ? "border-sage/50 bg-sage/10"
              : "border-[#99372a]/30 bg-[#99372a]/5 text-[#7a2b20]",
          )}
        >
          {state.status === "success" ? <Check className="mt-1 size-4 shrink-0" /> : null}
          <span>
            {state.message}{" "}
            {state.status === "success" ? (
              <Link href="/cart" className="underline underline-offset-2">
                دیدن سبد
              </Link>
            ) : null}
          </span>
        </div>
      ) : null}

      {wholesalePriceToman && moq ? (
        <div className="mt-6 border-t border-line pt-5">
          <p className="text-sm leading-7">
            عمده‌فروشی از <span className="font-medium">{formatMoney(wholesalePriceToman, currency)}</span> · حداقل{" "}
            {toFaDigits(moq)} عدد
          </p>
          <Link href="/wholesale" className="link-underline mt-3 inline-flex text-ink">
            درخواست عمده‌فروشی
          </Link>
        </div>
      ) : null}
    </div>
  );
}
