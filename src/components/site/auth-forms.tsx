"use client";

import { useActionState } from "react";
import Link from "next/link";
import { customerLogin, customerRegister } from "@/server/actions/auth";
import { idleState } from "@/lib/action-types";
import { Alert, Field } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";

export function LoginForm() {
  const [state, formAction] = useActionState(customerLogin, idleState);

  return (
    <form action={formAction} className="space-y-5">
      {state.status === "error" && state.message ? <Alert tone="error">{state.message}</Alert> : null}
      <Field label="ایمیل" htmlFor="email" required error={state.errors?.email}>
        <input id="email" name="email" type="email" className="field" autoComplete="email" required dir="ltr" />
      </Field>
      <Field label="رمز عبور" htmlFor="password" required error={state.errors?.password}>
        <input
          id="password"
          name="password"
          type="password"
          className="field"
          autoComplete="current-password"
          required
          dir="ltr"
        />
      </Field>
      <SubmitButton className="btn btn-primary w-full" pendingLabel="در حال ورود…">
        ورود به حساب
      </SubmitButton>
      <p className="text-center text-sm text-muted">
        حساب ندارید؟{" "}
        <Link href="/account/register" className="text-ink underline underline-offset-4">
          ساخت حساب
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, formAction] = useActionState(customerRegister, idleState);

  return (
    <form action={formAction} className="space-y-5">
      {state.status === "error" && state.message ? <Alert tone="error">{state.message}</Alert> : null}
      <Field label="نام و نام خانوادگی" htmlFor="name" required error={state.errors?.name}>
        <input id="name" name="name" className="field" autoComplete="name" required />
      </Field>
      <Field label="ایمیل" htmlFor="email" required error={state.errors?.email}>
        <input id="email" name="email" type="email" className="field" autoComplete="email" required dir="ltr" />
      </Field>
      <Field label="شماره تماس (اختیاری)" htmlFor="phone" error={state.errors?.phone}>
        <input id="phone" name="phone" type="tel" className="field" autoComplete="tel" dir="ltr" />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="رمز عبور" htmlFor="password" required error={state.errors?.password} hint="حداقل ۸ نویسه">
          <input
            id="password"
            name="password"
            type="password"
            className="field"
            autoComplete="new-password"
            required
            dir="ltr"
          />
        </Field>
        <Field label="تکرار رمز عبور" htmlFor="confirmPassword" required error={state.errors?.confirmPassword}>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            className="field"
            autoComplete="new-password"
            required
            dir="ltr"
          />
        </Field>
      </div>
      <SubmitButton className="btn btn-primary w-full" pendingLabel="در حال ساخت حساب…">
        ساخت حساب
      </SubmitButton>
      <p className="text-center text-sm text-muted">
        قبلاً حساب ساخته‌اید؟{" "}
        <Link href="/account/login" className="text-ink underline underline-offset-4">
          ورود
        </Link>
      </p>
    </form>
  );
}
