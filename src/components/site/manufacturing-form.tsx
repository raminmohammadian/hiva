"use client";

import { useActionState } from "react";
import { Paperclip } from "lucide-react";
import { submitManufacturingRequest } from "@/server/actions/inquiries";
import { idleState } from "@/lib/action-types";
import { Alert, Field, FormGrid } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";

const cooperationTypes = [
  "تولید کامل",
  "برش، دوخت و پرداخت (CMT)",
  "نمونه‌سازی و توسعه",
  "الگوسازی و درجه‌بندی",
  "برند اختصاصی",
  "سایر",
];

export function ManufacturingForm() {
  const [state, formAction] = useActionState(submitManufacturingRequest, idleState);

  if (state.status === "success") {
    return (
      <div className="border border-sage/40 bg-sage/10 p-8">
        <p className="text-[0.78rem] text-sage">درخواست ثبت شد</p>
        <p className="mt-4 text-2xl leading-relaxed">سپاسگزاریم.</p>
        <p className="mt-3 max-w-md text-sm leading-8 text-muted">{state.message}</p>
        <p className="mt-6 text-xs leading-6 text-muted">
          این شماره را برای پیگیری نگه دارید؛ تیم تولید از نشانی production@hiva.studio پاسخ می‌دهد.
        </p>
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
        <Field label="نام کسب‌وکار" htmlFor="businessName" error={state.errors?.businessName}>
          <input id="businessName" name="businessName" className="field" autoComplete="organization" />
        </Field>
        <Field label="ایمیل" htmlFor="email" required error={state.errors?.email}>
          <input id="email" name="email" type="email" className="field" autoComplete="email" required dir="ltr" />
        </Field>
        <Field label="تلفن" htmlFor="phone" error={state.errors?.phone}>
          <input id="phone" name="phone" type="tel" className="field" autoComplete="tel" dir="ltr" />
        </Field>
        <Field label="کشور" htmlFor="country" error={state.errors?.country}>
          <input id="country" name="country" className="field" autoComplete="country-name" />
        </Field>
        <Field label="نوع همکاری" htmlFor="cooperationType" required error={state.errors?.cooperationType}>
          <select id="cooperationType" name="cooperationType" className="field" required defaultValue="">
            <option value="" disabled>
              انتخاب کنید…
            </option>
            {cooperationTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </Field>
        <Field label="نوع محصول یا لباس" htmlFor="productType" error={state.errors?.productType} hint="پیراهن، اورشرت، تیلورینگ سبک…">
          <input id="productType" name="productType" className="field" />
        </Field>
        <Field label="تعداد تقریبی" htmlFor="quantity" error={state.errors?.quantity} hint="تعداد در هر مدل یا کل سفارش">
          <input id="quantity" name="quantity" className="field" placeholder="مثلاً ۲۵۰ عدد" />
        </Field>
        <Field label="مالکیت پارچه" htmlFor="fabricOwnership" required error={state.errors?.fabricOwnership} className="sm:col-span-2">
          <select id="fabricOwnership" name="fabricOwnership" className="field" required defaultValue="">
            <option value="" disabled>
              انتخاب کنید…
            </option>
            <option value="تأمین توسط تولیدکننده">تأمین توسط تولیدکننده</option>
            <option value="تأمین توسط مشتری">تأمین توسط مشتری</option>
            <option value="هنوز مشخص نیست">هنوز مشخص نیست</option>
          </select>
        </Field>
      </FormGrid>

      <Field
        label="شرح پروژه"
        htmlFor="message"
        required
        error={state.errors?.message}
        hint="فرم لباس، پارچه، زمان‌بندی و مرحلهٔ فعلی کار."
      >
        <textarea id="message" name="message" className="field" rows={5} required />
      </Field>

      <Field label="یادداشت تکمیلی" htmlFor="notes" error={state.errors?.notes}>
        <textarea id="notes" name="notes" className="field" rows={3} />
      </Field>

      <Field
        label="تصویر مرجع (اختیاری)"
        htmlFor="attachment"
        error={state.errors?.attachment}
        hint="JPG، PNG یا WebP تا ۸ مگابایت — طرح، صفحهٔ تک‌پک یا نمونهٔ لباس."
      >
        <label
          htmlFor="attachment"
          className="flex min-h-24 cursor-pointer items-center justify-center gap-2 border border-dashed border-line bg-surface px-4 text-sm text-muted transition-colors hover:border-sage"
        >
          <Paperclip className="size-4" />
          پیوست تصویر مرجع
        </label>
        <input id="attachment" name="attachment" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" />
      </Field>

      <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-[0.8rem] leading-7 text-muted">
          به هر درخواست تولید حداکثر تا دو روز کاری پاسخ می‌دهیم. حداقل سفارش از ۵۰ عدد در هر مدل است.
        </p>
        <SubmitButton className="btn btn-primary" pendingLabel="در حال ارسال…">
          ارسال درخواست تولید
        </SubmitButton>
      </div>
    </form>
  );
}
