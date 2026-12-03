import "server-only";
import { db } from "@/lib/db";
import { defaultTheme, normaliseTheme, type SiteThemeConfig } from "@/lib/theme";
import { cache } from "react";
import { cookies } from "next/headers";
import { getSessionUser, isAdminRole } from "@/lib/auth";

/**
 * Theme used by the public site. When an administrator has enabled the draft
 * preview cookie, their browser sees the unpublished draft instead.
 */
export const getPublishedTheme = cache(async (): Promise<SiteThemeConfig> => {
  try {
    const row = await db.siteTheme.findUnique({ where: { id: "site" } });
    if (!row) return defaultTheme;

    if (await isThemePreviewEnabled()) {
      return normaliseTheme(JSON.parse(row.draft));
    }
    return normaliseTheme(JSON.parse(row.published));
  } catch {
    return defaultTheme;
  }
});

/** True only for a signed-in administrator who opted into draft preview. */
export const isThemePreviewEnabled = cache(async (): Promise<boolean> => {
  try {
    const store = await cookies();
    if (store.get("hiva_theme_preview")?.value !== "1") return false;
    const user = await getSessionUser();
    return Boolean(user && isAdminRole(user.role));
  } catch {
    return false;
  }
});

export async function getThemeRecord() {
  const row = await db.siteTheme.findUnique({ where: { id: "site" } });
  if (row) {
    return {
      draft: normaliseTheme(safeParse(row.draft)),
      published: normaliseTheme(safeParse(row.published)),
      updatedAt: row.updatedAt,
      publishedAt: row.publishedAt,
      hasUnpublishedChanges: row.draft !== row.published,
    };
  }
  const empty = JSON.stringify(defaultTheme);
  const created = await db.siteTheme.create({
    data: { id: "site", draft: empty, published: empty, publishedAt: new Date() },
  });
  return {
    draft: defaultTheme,
    published: defaultTheme,
    updatedAt: created.updatedAt,
    publishedAt: created.publishedAt,
    hasUnpublishedChanges: false,
  };
}

function safeParse(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
}

export type SiteSettings = {
  brandName: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  instagram: string;
  announcement: string;
  announcementEnabled: boolean;
  freeShippingThresholdToman: number;
  shippingFlatRateToman: number;
  currency: string;
  seoTitle: string;
  seoDescription: string;
  footerNote: string;
  wholesaleEmail: string;
  manufacturingEmail: string;
};

export const defaultSettings: SiteSettings = {
  brandName: "HIVA",
  tagline: "پوشاک مردانه، با دوختِ آتلیه‌ای.",
  contactEmail: "studio@hiva.studio",
  contactPhone: "۰۲۱ ۸۸۴۲ ۱۱۹۰",
  address: "تهران، خیابان ولیعصر، کوچه بهار، پلاک ۱۸، آتلیه هیوا",
  instagram: "https://instagram.com/hiva",
  announcement: "ارسال رایگان برای سفارش‌های بالای ۲٬۵۰۰٬۰۰۰ تومان",
  announcementEnabled: true,
  freeShippingThresholdToman: 2500000,
  shippingFlatRateToman: 120000,
  currency: "IRT",
  seoTitle: "هیوا — پوشاک مردانه، ساخته‌شده در آتلیه",
  seoDescription:
    "هیوا خانه‌ای پوشاک با کارگاه اختصاصی است؛ پیراهن‌های دوخته‌شده با دقت، پارچه‌های منتخب و تولید کامل برای همکاران.",
  footerNote: "طراحی و تولید در آتلیه هیوا.",
  wholesaleEmail: "partners@hiva.studio",
  manufacturingEmail: "production@hiva.studio",
};

/** General site settings live in the same key/value table as CMS content. */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const row = await db.cmsPage.findUnique({ where: { slug: "__settings" } });
    if (!row) return defaultSettings;
    return { ...defaultSettings, ...JSON.parse(row.content) };
  } catch {
    return defaultSettings;
  }
});

export async function saveSiteSettings(settings: SiteSettings) {
  await db.cmsPage.upsert({
    where: { slug: "__settings" },
    update: { content: JSON.stringify(settings), title: "Site settings", status: "PUBLISHED" },
    create: {
      slug: "__settings",
      title: "Site settings",
      content: JSON.stringify(settings),
      status: "PUBLISHED",
    },
  });
}
