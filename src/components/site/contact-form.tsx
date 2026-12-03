"use client";

import { useActionState } from "react";
import { submitContactMessage } from "@/server/actions/inquiries";
import { idleState } from "@/lib/action-types";
import { Alert, Field } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";

export function ContactForm() {
  const [state, formAction] = useActionState(submitContactMessage, idleState);

  if (state.status === "success") {
    return (
      <div className="border border-sage/40 bg-sage/10 p-8">
        <p className="text-[0.78rem] text-sage">پیام ارسال شد</p>
        <p className="mt-4 text-2xl leading-relaxed">سپاسگزاریم.</p>
        <p className="mt-3 text-sm leading-8 text-muted">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {state.status === "error" && state.message ? <Alert tone="error">{state.message}</Alert> : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="نام" htmlFor="name" required error={state.errors?.name}>
          <input id="name" name="name" className="field" autoComplete="name" required />
        </Field>
        <Field label="ایمیل" htmlFor="email" required error={state.errors?.email}>
          <input id="email" name="email" type="email" className="field" autoComplete="email" required dir="ltr" />
        </Field>
      </div>
      <Field label="تلفن (اختیاری)" htmlFor="phone" error={state.errors?.phone}>
        <input id="phone" name="phone" type="tel" className="field" autoComplete="tel" dir="ltr" />
      </Field>
      <Field label="پیام" htmlFor="message" required error={state.errors?.message}>
        <textarea id="message" name="message" className="field" rows={5} required />
      </Field>
      <SubmitButton className="btn btn-primary w-full sm:w-auto" pendingLabel="در حال ارسال…">
        ارسال پیام
      </SubmitButton>
    </form>
  );
}
