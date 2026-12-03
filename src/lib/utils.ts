const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/** Converts Latin digits in a string to Persian digits. */
export function toFaDigits(value: string | number) {
  return String(value).replace(/\d/g, (digit) => FA_DIGITS[Number(digit)]);
}

export function toLatinDigits(value: string) {
  return value.replace(/[۰-۹]/g, (digit) => String(FA_DIGITS.indexOf(digit)));
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

/**
 * Money is stored in minor units (1 ریال/تومان = 100 units). The storefront
 * trades in Toman; other currencies fall back to a Latin-formatted amount.
 */
export function formatMoney(cents: number, currency = "IRT") {
  if (currency === "IRT" || currency === "IRR") {
    const amount = Math.round(cents / 100);
    return `${formatNumber(amount)} تومان`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function formatDate(date: Date | string, locale: "fa-IR" | "en-GB" = "fa-IR") {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function formatDateTime(date: Date | string, locale: "fa-IR" | "en-GB" = "fa-IR") {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function orderNumber() {
  const stamp = Date.now().toString().slice(-6);
  const rand = Math.floor(Math.random() * 900 + 100);
  return `HV-${stamp}${rand}`;
}

export function inquiryReference(type: string) {
  const prefix = type === "MANUFACTURING" ? "MFG" : type === "WHOLESALE" ? "WSL" : "GEN";
  return `${prefix}-${Date.now().toString().slice(-6)}`;
}

export function stockLabel(stock: number) {
  if (stock <= 0) return "ناموجود";
  if (stock <= 3) return "موجودی کم";
  return "موجود";
}

export function jsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}
