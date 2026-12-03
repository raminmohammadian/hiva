import Link from "next/link";
import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, ArrowUpLeft } from "lucide-react";
import { cx } from "@/lib/utils";

export function AdminPageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-[#e5e0d6] pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="text-[0.7rem] text-[#8a8b84]">{eyebrow}</p>
        ) : null}
        <h1 className="mt-1 text-[1.6rem] font-normal tracking-[-0.01em]">{title}</h1>
        {description ? <p className="mt-1.5 max-w-2xl text-[0.82rem] text-[#6f726b]">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Flash({ saved, error }: { saved?: string; error?: string }) {
  if (!saved && !error) return null;
  return (
    <div
      role="status"
      className={cx(
        "mt-4 flex items-start gap-2 rounded border px-3 py-2 text-[0.8rem]",
        error ? "border-[#e3c4bd] bg-[#fbeeea] text-[#8a3326]" : "border-[#cbd3c4] bg-[#eef2e9] text-[#3d4a34]",
      )}
    >
      {error ? <AlertTriangle className="mt-0.5 size-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 size-4 shrink-0" />}
      <span>{error ?? saved}</span>
    </div>
  );
}

export function StatCard({
  label,
  value,
  note,
  href,
}: {
  label: string;
  value: string | number;
  note?: string;
  href?: string;
}) {
  const inner = (
    <div className="admin-card h-full p-4 transition-colors hover:border-[#c9c2b4]">
      <p className="text-[0.7rem] text-[#8a8b84]">{label}</p>
      <p className="mt-2 text-2xl tracking-[-0.02em]">{value}</p>
      {note ? <p className="mt-1 text-[0.72rem] text-[#8a8b84]">{note}</p> : null}
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "success" | "warning" | "danger" | "info" }) {
  const tones = {
    neutral: "bg-[#f1eee6] text-[#5e605a]",
    success: "bg-[#e6eee0] text-[#3d5a35]",
    warning: "bg-[#f7ecd8] text-[#7a5a24]",
    danger: "bg-[#f9e5df] text-[#8a3326]",
    info: "bg-[#e7ecef] text-[#3d4d5a]",
  };
  return (
    <span className={cx("inline-flex items-center px-2 py-0.5 text-[0.68rem]", tones[tone])}>
      {children}
    </span>
  );
}

export function Section({ title, description, children, actions }: { title: string; description?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="admin-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee9df] px-4 py-3">
        <div>
          <h2 className="text-[0.92rem] font-medium">{title}</h2>
          {description ? <p className="mt-0.5 text-[0.74rem] text-[#8a8b84]">{description}</p> : null}
        </div>
        {actions}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="py-10 text-center">
      <p className="text-[0.95rem]">{title}</p>
      {description ? <p className="mx-auto mt-1 max-w-sm text-[0.78rem] text-[#8a8b84]">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function FieldRow({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label className="admin-label">{label}</label>
      {children}
      {hint ? <p className="mt-1 text-[0.68rem] text-[#9a9b94]">{hint}</p> : null}
    </div>
  );
}

export function ViewLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-[0.74rem] text-[#4c5347] underline underline-offset-4 hover:text-[#202321]">
      {children} <ArrowUpLeft className="size-3" />
    </Link>
  );
}
