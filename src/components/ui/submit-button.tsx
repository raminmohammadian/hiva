"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { cx } from "@/lib/utils";

export function SubmitButton({
  children,
  className = "btn btn-primary",
  pendingLabel,
}: {
  children: React.ReactNode;
  className?: string;
  pendingLabel?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={cx(className, "disabled:opacity-60")} disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="size-3.5 animate-spin" aria-hidden />
          {pendingLabel ?? "Sending…"}
        </>
      ) : (
        children
      )}
    </button>
  );
}
