import "server-only";
import { redirect } from "next/navigation";
import { normaliseTheme, type SiteThemeConfig } from "@/lib/theme";

export function backTo(path: string, params?: Record<string, string | undefined>): never {
  const query = new URLSearchParams();
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value) query.set(key, value);
  });
  const qs = query.toString();
  redirect(qs ? `${path}?${qs}` : path);
}

const HEX = /^#[0-9a-fA-F]{6}$/;

export function parseThemeForm(formData: FormData): SiteThemeConfig {
  const value = (key: string, fallback: string) => String(formData.get(key) ?? fallback);
  const colour = (key: string, fallback: string) => {
    const raw = String(formData.get(key) ?? fallback);
    return HEX.test(raw) ? raw.toUpperCase() : fallback;
  };
  const number = (key: string, fallback: number, min = 0, max = 10000) => {
    const parsed = Number(formData.get(key));
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(max, Math.max(min, parsed));
  };

  return normaliseTheme({
    colors: {
      ink: colour("color_ink", "#202321"),
      background: colour("color_background", "#F2EFE8"),
      surface: colour("color_surface", "#F7F5F0"),
      sage: colour("color_sage", "#788073"),
      taupe: colour("color_taupe", "#B6AA98"),
      muted: colour("color_muted", "#6C6F68"),
      line: colour("color_line", "#D9D3C7"),
      accent: colour("color_accent", "#202321"),
      onAccent: colour("color_onAccent", "#F2EFE8"),
    },
    typography: {
      headingFamily: value("headingFamily", "vazir") as SiteThemeConfig["typography"]["headingFamily"],
      bodyFamily: value("bodyFamily", "vazir") as SiteThemeConfig["typography"]["bodyFamily"],
      persianFamily: value("persianFamily", "vazirmatn") as SiteThemeConfig["typography"]["persianFamily"],
      baseSize: number("baseSize", 16, 13, 20),
      h1Size: number("h1Size", 68, 40, 160),
      h2Size: number("h2Size", 46, 28, 110),
      h3Size: number("h3Size", 28, 20, 60),
      headingWeight: [300, 400, 500, 600].includes(number("headingWeight", 500))
        ? number("headingWeight", 500)
        : 500,
      bodyWeight: [300, 400, 500, 600].includes(number("bodyWeight", 400)) ? number("bodyWeight", 400) : 400,
      headingLineHeight: number("headingLineHeight", 1.32, 0.8, 1.8),
      bodyLineHeight: number("bodyLineHeight", 1.9, 1.3, 2.1),
      headingTracking: number("headingTracking", 0, -6, 6),
    },
    layout: {
      radius: number("radius", 2, 0, 24),
      sectionSpacing: number("sectionSpacing", 112, 48, 200),
      containerWidth: number("containerWidth", 1440, 1080, 1760),
      buttonStyle: value("buttonStyle", "solid") as SiteThemeConfig["layout"]["buttonStyle"],
      productImageRatio: value("productImageRatio", "portrait") as SiteThemeConfig["layout"]["productImageRatio"],
    },
  });
}

export function dollarsToCents(value: FormDataEntryValue | null): number | null {
  if (value === null) return null;
  const raw = String(value).trim();
  if (!raw) return null;
  const parsed = Number(raw.replace(/[$,\s]/g, ""));
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed * 100);
}

export function centsToInput(cents: number | null | undefined) {
  if (cents === null || cents === undefined) return "";
  return (cents / 100).toFixed(2).replace(/\.00$/, "");
}

export function parseOptionalInt(value: FormDataEntryValue | null) {
  if (value === null || String(value).trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.floor(parsed) : null;
}

export function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export type VariantInput = {
  size: string;
  color: string;
  colorHex?: string | null;
  sku: string;
  stock: number;
  priceDelta?: number;
};

/** Parses the "Size | Colour | Hex | SKU | Stock | Delta" variant textarea. */
export function parseVariantLines(raw: string): VariantInput[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const [size = "", color = "", colorHex = "", sku = "", stock = "0", priceDelta = "0"] = line
        .split("|")
        .map((part) => part.trim());
      return {
        size: size.toUpperCase() || "OS",
        color: color || "Natural",
        colorHex: colorHex || null,
        sku: sku || `HV-${Date.now()}-${index}`,
        stock: Number(stock) || 0,
        priceDelta: Number(priceDelta) || 0,
      };
    });
}

export function slugifyName(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
