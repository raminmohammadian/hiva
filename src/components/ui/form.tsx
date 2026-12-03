import type { ReactNode } from "react";
import { cx } from "@/lib/utils";

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  error?: string[];
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("flex flex-col", className)}>
      <label className="field-label" htmlFor={htmlFor}>
        {label}
        {required ? <span aria-hidden className="ml-1 text-sage">*</span> : null}
      </label>
      {children}
      {hint && !error?.length ? <p className="mt-1.5 text-xs text-muted">{hint}</p> : null}
      {error?.length ? (
        <p className="mt-1.5 text-xs text-[#99372a]" role="alert">
          {error[0]}
        </p>
      ) : null}
    </div>
  );
}

export function Alert({
  tone,
  children,
}: {
  tone: "success" | "error" | "neutral";
  children: ReactNode;
}) {
  const styles =
    tone === "success"
      ? "border-sage/40 bg-sage/10 text-ink"
      : tone === "error"
        ? "border-[#99372a]/30 bg-[#99372a]/5 text-[#7a2b20]"
        : "border-line bg-surface text-muted";
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cx("border px-4 py-3 text-sm", styles)}>
      {children}
    </div>
  );
}

export function FormGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("grid gap-5 sm:grid-cols-2", className)}>{children}</div>;
}
