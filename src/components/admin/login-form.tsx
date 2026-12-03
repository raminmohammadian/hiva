"use client";

import { useActionState } from "react";
import { adminLogin } from "@/server/actions/auth";
import { idleState } from "@/lib/action-types";
import { Alert } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";

export function AdminLoginForm() {
  const [state, formAction] = useActionState(adminLogin, idleState);

  return (
    <form action={formAction} className="space-y-4">
      {state.status === "error" && state.message ? <Alert tone="error">{state.message}</Alert> : null}
      <div>
        <label className="admin-label" htmlFor="email">
          ایمیل
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="admin-input"
          placeholder="you@hiva.studio"
          dir="ltr"
        />
      </div>
      <div>
        <label className="admin-label" htmlFor="password">
          رمز عبور
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="admin-input"
          dir="ltr"
        />
      </div>
      <SubmitButton className="admin-btn admin-btn-primary w-full" pendingLabel="در حال ورود…">
        ورود به پنل
      </SubmitButton>
    </form>
  );
}
