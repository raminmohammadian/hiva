"use client";

import { useActionState } from "react";
import { Alert, Field, FormGrid } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { placeOrder } from "@/server/actions/checkout";
import { idleState } from "@/lib/action-types";

export function CheckoutForm({
  defaults,
}: {
  defaults: {
    customerName: string;
    email: string;
    phone: string;
    company: string;
    country: string;
  };
}) {
  const [state, formAction] = useActionState(placeOrder, idleState);

  return (
    <form action={formAction} className="space-y-8">
      {state.status === "error" && state.message ? <Alert tone="error">{state.message}</Alert> : null}

      <fieldset className="space-y-5">
        <legend className="mb-4 text-base font-medium">۰۱ — اطلاعات تماس</legend>
        <FormGrid>
          <Field label="نام و نام خانوادگی" htmlFor="customerName" required error={state.errors?.customerName}>
            <input
              id="customerName"
              name="customerName"
              defaultValue={defaults.customerName}
              className="field"
              autoComplete="name"
              required
            />
          </Field>
          <Field label="ایمیل" htmlFor="email" required error={state.errors?.email}>
            <input
              id="email"
              name="email"
              type="email"
              defaultValue={defaults.email}
              className="field"
              autoComplete="email"
              required
              dir="ltr"
            />
          </Field>
          <Field label="شماره تماس" htmlFor="phone" required error={state.errors?.phone}>
            <input
              id="phone"
              name="phone"
              type="tel"
              defaultValue={defaults.phone}
              className="field"
              autoComplete="tel"
              required
              dir="ltr"
            />
          </Field>
          <Field label="شرکت (اختیاری)" htmlFor="company" error={state.errors?.company}>
            <input id="company" name="company" defaultValue={defaults.company} className="field" autoComplete="organization" />
          </Field>
        </FormGrid>
      </fieldset>

      <fieldset className="space-y-5 border-t border-line pt-8">
        <legend className="mb-4 text-base font-medium">۰۲ — نشانی تحویل</legend>
        <FormGrid>
          <Field label="نشانی" htmlFor="addressLine1" required error={state.errors?.addressLine1} className="sm:col-span-2">
            <input id="addressLine1" name="addressLine1" className="field" autoComplete="address-line1" required />
          </Field>
          <Field label="واحد، پلاک تکمیلی (اختیاری)" htmlFor="addressLine2" error={state.errors?.addressLine2} className="sm:col-span-2">
            <input id="addressLine2" name="addressLine2" className="field" autoComplete="address-line2" />
          </Field>
          <Field label="شهر" htmlFor="city" required error={state.errors?.city}>
            <input id="city" name="city" className="field" autoComplete="address-level2" required />
          </Field>
          <Field label="استان" htmlFor="region" error={state.errors?.region}>
            <input id="region" name="region" className="field" autoComplete="address-level1" />
          </Field>
          <Field label="کد پستی" htmlFor="postalCode" error={state.errors?.postalCode}>
            <input id="postalCode" name="postalCode" className="field" autoComplete="postal-code" dir="ltr" />
          </Field>
          <Field label="کشور" htmlFor="country" required error={state.errors?.country}>
            <input
              id="country"
              name="country"
              defaultValue={defaults.country || "ایران"}
              className="field"
              autoComplete="country-name"
              required
            />
          </Field>
        </FormGrid>
        <Field label="یادداشت سفارش (اختیاری)" htmlFor="notes" error={state.errors?.notes}>
          <textarea id="notes" name="notes" className="field" rows={3} placeholder="توضیح ارسال، اصلاح لباس، هدیه…" />
        </Field>
      </fieldset>

      <div className="border border-line bg-surface p-4 text-[0.82rem] leading-7 text-muted">
        <p className="font-medium text-ink">پرداخت هنگام تأیید سفارش</p>
        <p className="mt-1">
          در این نسخهٔ اولیه درگاه پرداخت آنلاین متصل نیست. سفارش شما ثبت می‌شود و آتلیه برای هماهنگی پرداخت و
          ارسال با شما تماس می‌گیرد.
        </p>
      </div>

      <SubmitButton className="btn btn-primary w-full" pendingLabel="در حال ثبت سفارش…">
        ثبت سفارش
      </SubmitButton>
    </form>
  );
}
