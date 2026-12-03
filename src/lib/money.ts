/**
 * Canonical currency helpers. HIVA stores all money as integer TOMAN.
 * One toman = 10 rial. There is no "cents" unit in this project.
 */
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function toLatinNumeric(value: string) {
  return value
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)));
}

/**
 * Parses a user-entered toman amount. Accepts Persian/Arabic digits and
 * thousands separators; rejects fractions, negatives and non-numeric input.
 */
export function parseToman(value: string | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  const raw = toLatinNumeric(String(value).trim())
    .replace(/[,٬\s]/g, "")
    .replace(/[۰-۹]/g, "");
  if (!raw) return null;
  if (!/^\d+$/.test(raw)) return null;
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed < 0) return null;
  return parsed;
}

export function isValidTomanAmount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

/** Formats an integer toman amount with Latin digits (UI uses fa-IR elsewhere). */
export function tomanToDigits(toman: number) {
  if (!Number.isSafeInteger(toman)) throw new Error("Money must be an integer toman value");
  return String(toman);
}
