import Link from "next/link";
import { cx } from "@/lib/utils";

export function Logo({
  className,
  tone = "ink",
  href = "/",
}: {
  className?: string;
  tone?: "ink" | "light";
  href?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="هیوا — صفحه اصلی"
      className={cx(
        "brand-wordmark select-none text-[1.5rem] leading-none",
        tone === "light" ? "text-ivory" : "text-ink",
        className,
      )}
    >
      HIVA
    </Link>
  );
}
