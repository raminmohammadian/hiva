"use client";

import { useActionState } from "react";
import { submitWholesaleInquiry } from "@/server/actions/inquiries";
import { idleState } from "@/lib/action-types";
import { Alert, Field, FormGrid } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";

export function WholesaleForm() {
  const [state, formAction] = useActionState(submitWholesaleInquiry, idleState);

  if (state.status === "success") {
    return (
      <div className="border border-sage/40 bg-sage/10 p-8">
        <p className="text-[0.78rem] text-sage">درخواست ثبت شد</p>
        <p className="mt-4 text-2xl leading-relaxed">سپاسگزاریم.</p>
        <p className="mt-3 max-w-md text-sm leading-8 text-muted">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      {state.status === "error" && state.message ? <Alert tone="error">{state.message}</Alert> : null}
      <FormGrid>
        <Field label="نام" htmlFor="name" required error={state.errors?.name}>
          <input id="name" name="name" className="field" autoComplete="name" required />
        </Field>
        <Field label="نام فروشگاه" htmlFor="businessName" required error={state.errors?.businessName}>
          <input id="businessName" name="businessName" className="field" autoComplete="organization" required />
        </Field>
        <Field label="ایمیل" htmlFor="email" required error={state.errors?.email}>
          <input id="email" name="email" type="email" className="field" autoComplete="email" required dir="ltr" />
        </Field>
        <Field label="تلفن" htmlFor="phone" error={state.errors?.phone}>
          <input id="phone" name="phone" type="tel" className="field" autoComplete="tel" dir="ltr" />
        </Field>
        <Field label="کشور / شهر" htmlFor="country" error={state.errors?.country}>
          <input id="country" name="country" className="field" />
        </Field>
        <Field label="محصولات مورد نظر" htmlFor="productType" error={state.errors?.productType}>
          <input id="productType" name="productType" className="field" placeholder="پیراهن، اورشرت…" />
        </Field>
        <Field label="حجم سفارش اولیه" htmlFor="quantity" error={state.errors?.quantity} className="sm:col-span-2">
          <input id="quantity" name="quantity" className="field" placeholder="مثلاً ۴۰ عدد" />
        </Field>
      </FormGrid>
      <Field label="دربارهٔ فروشگاه شما" htmlFor="message" required error={state.errors?.message}>
        <textarea id="message" name="message" className="field" rows={4} required />
      </Field>
      <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-[0.8rem] leading-7 text-muted">
          سفارش آغازین از ۲۴ عدد در هر مدل. شرایط تجاری و لیست قیمت پس از تأیید ارسال می‌شود.
        </p>
        <SubmitButton className="btn btn-primary" pendingLabel="در حال ارسال…">
          ارسال درخواست عمده‌فروشی
        </SubmitButton>
      </div>
    </form>
  );
}
