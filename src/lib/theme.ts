export type ThemeColors = {
  ink: string;
  background: string;
  surface: string;
  sage: string;
  taupe: string;
  muted: string;
  line: string;
  accent: string;
  onAccent: string;
};

export type ThemeTypography = {
  headingFamily: "vazir" | "instrument" | "cormorant" | "inter";
  bodyFamily: "vazir" | "inter" | "cormorant";
  persianFamily: "vazirmatn" | "inter";
  baseSize: number;
  h1Size: number;
  h2Size: number;
  h3Size: number;
  headingWeight: number;
  bodyWeight: number;
  headingLineHeight: number;
  bodyLineHeight: number;
  headingTracking: number;
};

export type ThemeLayout = {
  radius: number;
  sectionSpacing: number;
  containerWidth: number;
  buttonStyle: "solid" | "outline" | "understated";
  productImageRatio: "portrait" | "square" | "tall";
};

export type SiteThemeConfig = {
  colors: ThemeColors;
  typography: ThemeTypography;
  layout: ThemeLayout;
};

/**
 * Persian-first defaults. Persian script needs generous line height, no
 * letter-spacing and a heavier heading weight than the Latin serif original.
 */
export const defaultTheme: SiteThemeConfig = {
  colors: {
    ink: "#202321",
    background: "#F2EFE8",
    surface: "#F7F5F0",
    sage: "#788073",
    taupe: "#B6AA98",
    muted: "#6C6F68",
    line: "#D9D3C7",
    accent: "#202321",
    onAccent: "#F2EFE8",
  },
  typography: {
    headingFamily: "vazir",
    bodyFamily: "vazir",
    persianFamily: "vazirmatn",
    baseSize: 16,
    h1Size: 68,
    h2Size: 46,
    h3Size: 28,
    headingWeight: 500,
    bodyWeight: 400,
    headingLineHeight: 1.32,
    bodyLineHeight: 1.9,
    headingTracking: 0,
  },
  layout: {
    radius: 2,
    sectionSpacing: 112,
    containerWidth: 1440,
    buttonStyle: "solid",
    productImageRatio: "portrait",
  },
};

const HEADING_FAMILIES: Record<ThemeTypography["headingFamily"], string> = {
  vazir: "var(--font-vazir), ui-sans-serif, system-ui, sans-serif",
  instrument: "var(--font-instrument), ui-serif, Georgia, serif",
  cormorant: "var(--font-cormorant), ui-serif, Georgia, serif",
  inter: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
};

const BODY_FAMILIES: Record<ThemeTypography["bodyFamily"], string> = {
  vazir: "var(--font-vazir), ui-sans-serif, system-ui, sans-serif",
  inter: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
  cormorant: "var(--font-cormorant), ui-serif, Georgia, serif",
};

const PERSIAN_FAMILIES: Record<ThemeTypography["persianFamily"], string> = {
  vazirmatn: "var(--font-vazir), var(--font-inter), sans-serif",
  inter: "var(--font-inter), sans-serif",
};

export const fontOptions = {
  heading: [
    { value: "vazir", label: "Vazirmatn (Persian display)" },
    { value: "instrument", label: "Instrument Serif (Latin editorial)" },
    { value: "cormorant", label: "Cormorant Garamond (Latin classic)" },
    { value: "inter", label: "Inter (Latin sans)" },
  ],
  body: [
    { value: "vazir", label: "Vazirmatn (Persian)" },
    { value: "inter", label: "Inter (Latin sans)" },
    { value: "cormorant", label: "Cormorant Garamond (Latin serif)" },
  ],
  persian: [
    { value: "vazirmatn", label: "Vazirmatn (Persian)" },
    { value: "inter", label: "Inter (Latin fallback)" },
  ],
} as const;

/** Merges a stored (possibly partial/older) config with defaults. */
export function normaliseTheme(input: unknown): SiteThemeConfig {
  const raw = (input ?? {}) as Partial<SiteThemeConfig>;
  return {
    colors: { ...defaultTheme.colors, ...(raw.colors ?? {}) },
    typography: { ...defaultTheme.typography, ...(raw.typography ?? {}) },
    layout: { ...defaultTheme.layout, ...(raw.layout ?? {}) },
  };
}

/** Returns the theme as CSS custom properties for the <html> element. */
export function themeToVars(theme: SiteThemeConfig): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const declaration of themeToCss(theme).split(";")) {
    const [key, ...rest] = declaration.split(":");
    if (key && rest.length > 0) vars[key.trim()] = rest.join(":").trim();
  }
  return vars;
}

/** Serialises the theme into CSS custom properties. */
export function themeToCss(theme: SiteThemeConfig) {
  const c = theme.colors;
  const t = theme.typography;
  const l = theme.layout;

  const weightMap: Record<number, string> = { 300: "300", 400: "400", 500: "500", 600: "600", 700: "700" };

  return [
    `--ink:${c.ink}`,
    `--bg:${c.background}`,
    `--surface:${c.surface}`,
    `--sage:${c.sage}`,
    `--taupe:${c.taupe}`,
    `--muted:${c.muted}`,
    `--line:${c.line}`,
    `--accent:${c.accent}`,
    `--on-accent:${c.onAccent}`,
    `--font-heading:${HEADING_FAMILIES[t.headingFamily] ?? HEADING_FAMILIES.vazir}`,
    `--font-body:${BODY_FAMILIES[t.bodyFamily] ?? BODY_FAMILIES.vazir}`,
    `--font-persian:${PERSIAN_FAMILIES[t.persianFamily] ?? PERSIAN_FAMILIES.vazirmatn}`,
    `--body-size:${t.baseSize}px`,
    `--h1-size:${t.h1Size}px`,
    `--h2-size:${t.h2Size}px`,
    `--h3-size:${t.h3Size}px`,
    `--heading-weight:${weightMap[t.headingWeight] ?? "500"}`,
    `--body-weight:${weightMap[t.bodyWeight] ?? "400"}`,
    `--heading-lh:${t.headingLineHeight}`,
    `--body-lh:${t.bodyLineHeight}`,
    `--tracking-heading:${(t.headingTracking / 100).toFixed(3)}em`,
    `--radius:${l.radius}px`,
    `--section-space:${l.sectionSpacing}px`,
    `--container:${l.containerWidth}px`,
  ].join(";");
}

export const productRatios: Record<ThemeLayout["productImageRatio"], string> = {
  portrait: "4 / 5",
  square: "1 / 1",
  tall: "3 / 4",
};
