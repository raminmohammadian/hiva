"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { saveImageUpload, countAssetUsage } from "@/lib/media";
import { getThemeRecord, saveSiteSettings, type SiteSettings } from "@/lib/settings";
import { backTo, getString, parseThemeForm } from "@/lib/admin-utils";
import { normaliseTheme } from "@/lib/theme";
import { audit } from "@/lib/audit";
import type { ActionState } from "@/lib/action-types";

function revalidateSite() {
  revalidatePath("/", "layout");
}

async function guard() {
  const user = await requireAdmin();
  if (!user) throw new Error("دسترسی غیرمجاز");
  return user;
}

/* ----------------------------- Homepage sections ----------------------------- */

export async function updateHomeSection(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  if (!id) backTo("/admin/homepage", { error: "بخش مشخص نشده است" });

  const settingsRaw = getString(formData, "settings");
  let settings = "{}";
  try {
    settings = JSON.stringify(JSON.parse(settingsRaw || "{}"));
  } catch {
    backTo("/admin/homepage", { error: "تنظیمات پیشرفته باید JSON معتبر باشد" });
  }

  await db.homeSection.update({
    where: { id },
    data: {
      eyebrow: getString(formData, "eyebrow") || null,
      title: getString(formData, "title") || null,
      subtitle: getString(formData, "subtitle") || null,
      body: getString(formData, "body") || null,
      imageUrl: getString(formData, "imageUrl") || null,
      mobileImageUrl: getString(formData, "mobileImageUrl") || null,
      ctaLabel: getString(formData, "ctaLabel") || null,
      ctaHref: getString(formData, "ctaHref") || null,
      secondaryLabel: getString(formData, "secondaryLabel") || null,
      secondaryHref: getString(formData, "secondaryHref") || null,
      settings,
    },
  });

  revalidateSite();
  backTo("/admin/homepage", { saved: "بخش به‌روزرسانی شد" });
}

export async function toggleHomeSection(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  const section = await db.homeSection.findUnique({ where: { id } });
  if (!section) backTo("/admin/homepage", { error: "بخش پیدا نشد" });

  await db.homeSection.update({ where: { id }, data: { isEnabled: !section.isEnabled } });
  revalidateSite();
  backTo("/admin/homepage", { saved: section.isEnabled ? "بخش پنهان شد" : "بخش فعال شد" });
}

export async function moveHomeSection(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  const direction = getString(formData, "direction");
  const sections = await db.homeSection.findMany({ orderBy: { sortOrder: "asc" } });
  const index = sections.findIndex((section) => section.id === id);
  if (index < 0) backTo("/admin/homepage", { error: "بخش پیدا نشد" });

  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (swapWith < 0 || swapWith >= sections.length) backTo("/admin/homepage");

  await db.$transaction([
    db.homeSection.update({ where: { id: sections[index].id }, data: { sortOrder: sections[swapWith].sortOrder } }),
    db.homeSection.update({ where: { id: sections[swapWith].id }, data: { sortOrder: sections[index].sortOrder } }),
  ]);

  revalidateSite();
  backTo("/admin/homepage", { saved: "ترتیب بخش‌ها به‌روزرسانی شد" });
}

/* --------------------------------- Banners --------------------------------- */

export async function saveBanner(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  const title = getString(formData, "title");
  const name = getString(formData, "name");
  const imageUrl = getString(formData, "imageUrl");

  if (!name || !title || !imageUrl) {
    backTo("/admin/banners", { error: "نام، عنوان و تصویر الزامی هستند", edit: id || undefined });
  }

  const startsAt = getString(formData, "startsAt");
  const endsAt = getString(formData, "endsAt");

  const data = {
    name,
    location: getString(formData, "location") || "HOMEPAGE_HERO",
    kicker: getString(formData, "kicker") || null,
    title,
    subtitle: getString(formData, "subtitle") || null,
    ctaLabel: getString(formData, "ctaLabel") || null,
    ctaHref: getString(formData, "ctaHref") || null,
    secondaryLabel: getString(formData, "secondaryLabel") || null,
    secondaryHref: getString(formData, "secondaryHref") || null,
    imageUrl,
    mobileImageUrl: getString(formData, "mobileImageUrl") || null,
    focalX: Number(formData.get("focalX") ?? 50),
    focalY: Number(formData.get("focalY") ?? 50),
    scale: Number(formData.get("scale") ?? 100),
    height: getString(formData, "height") || "large",
    overlay: Number(formData.get("overlay") ?? 30),
    textAlign: getString(formData, "textAlign") || "left",
    isActive: formData.get("isActive") === "on",
    startsAt: startsAt ? new Date(startsAt) : null,
    endsAt: endsAt ? new Date(endsAt) : null,
    sortOrder: Number(formData.get("sortOrder") ?? 0),
  };

  if (id) {
    await db.banner.update({ where: { id }, data });
  } else {
    await db.banner.create({ data });
  }

  revalidateSite();
  backTo("/admin/banners", { saved: id ? "بنر به‌روزرسانی شد" : "بنر ساخته شد" });
}

export async function toggleBanner(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  const banner = await db.banner.findUnique({ where: { id } });
  if (!banner) backTo("/admin/banners", { error: "بنر پیدا نشد" });
  await db.banner.update({ where: { id }, data: { isActive: !banner.isActive } });
  revalidateSite();
  backTo("/admin/banners", { saved: banner.isActive ? "بنر پنهان شد" : "بنر فعال شد" });
}

export async function deleteBanner(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  await db.banner.delete({ where: { id } }).catch(() => null);
  revalidateSite();
  backTo("/admin/banners", { saved: "بنر حذف شد" });
}

/* ---------------------------------- Media ---------------------------------- */

export async function uploadMedia(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  if (!user) return { status: "error", message: "دسترسی غیرمجاز." };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { status: "error", message: "یک تصویر برای بارگذاری انتخاب کنید." };
  }

  const result = await saveImageUpload(file, {
    folder: getString(formData, "folder") || "library",
    alt: getString(formData, "alt"),
  });

  if (!result.ok) return { status: "error", message: result.error };

  revalidatePath("/admin/media");
  return {
    status: "success",
    message: "تصویر بارگذاری شد.",
    data: { id: result.asset.id, url: result.asset.url, alt: result.asset.alt },
  };
}

export async function updateAsset(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  await db.asset.update({
    where: { id },
    data: {
      alt: getString(formData, "alt"),
      folder: getString(formData, "folder") || "general",
    },
  });
  revalidatePath("/admin/media");
  backTo("/admin/media", { saved: "اطلاعات رسانه به‌روزرسانی شد" });
}

export async function deleteAsset(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  const asset = await db.asset.findUnique({ where: { id } });
  if (!asset) backTo("/admin/media", { error: "فایل رسانه پیدا نشد" });

  const usage = await countAssetUsage(asset.url);
  if (usage > 0) {
    backTo("/admin/media", { error: `این تصویر در ${usage} جا استفاده شده است. ابتدا آنجا جایگزینش کنید.` });
  }

  await db.asset.delete({ where: { id } });
  revalidatePath("/admin/media");
  backTo("/admin/media", { saved: "تصویر از کتابخانه حذف شد" });
}

/* ---------------------------------- Theme ---------------------------------- */

export async function saveThemeDraft(formData: FormData) {
  await guard();
  const theme = parseThemeForm(formData);
  await db.siteTheme.upsert({
    where: { id: "site" },
    update: { draft: JSON.stringify(theme) },
    create: { id: "site", draft: JSON.stringify(theme), published: JSON.stringify(theme) },
  });
  revalidateSite();
  backTo(getString(formData, "returnTo") || "/admin/appearance", { saved: "پیش‌نویس ذخیره شد" });
}

export async function publishTheme() {
  const user = await guard();
  const record = await getThemeRecord();
  await db.siteTheme.update({
    where: { id: "site" },
    data: { published: JSON.stringify(record.draft), publishedAt: new Date() },
  });
  await audit({
    actor: user,
    action: "CONTENT_PUBLISH",
    entityType: "SiteTheme",
    entityId: "site",
    summary: "انتشار ظاهر سایت",
    after: { publishedAt: new Date().toISOString() },
  });
  revalidateSite();
  backTo("/admin/appearance", { saved: "ظاهر سایت منتشر شد" });
}

export async function discardThemeDraft() {
  await guard();
  const record = await getThemeRecord();
  await db.siteTheme.update({
    where: { id: "site" },
    data: { draft: JSON.stringify(normaliseTheme(record.published)) },
  });
  revalidateSite();
  backTo("/admin/appearance", { saved: "پیش‌نویس دور ریخته شد" });
}

export async function enableThemePreview() {
  await guard();
  (await cookies()).set("hiva_theme_preview", "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 4,
  });
  redirect("/");
}

export async function disableThemePreview() {
  (await cookies()).delete("hiva_theme_preview");
  redirect("/admin/appearance");
}

/* ----------------------------------- CMS ----------------------------------- */

export async function saveCmsPage(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  const title = getString(formData, "title");
  const slug = getString(formData, "slug");

  if (!title || !slug) backTo("/admin/content", { error: "عنوان و شناسه الزامی هستند", edit: id || undefined });

  const data = {
    title,
    slug,
    subtitle: getString(formData, "subtitle") || null,
    heroImageUrl: getString(formData, "heroImageUrl") || null,
    content: getString(formData, "content"),
    seoTitle: getString(formData, "seoTitle") || null,
    seoDescription: getString(formData, "seoDescription") || null,
    status: getString(formData, "status") || "DRAFT",
  };

  try {
    if (id) {
      await db.cmsPage.update({ where: { id }, data });
    } else {
      await db.cmsPage.create({ data });
    }
  } catch {
    backTo("/admin/content", { error: "این شناسه قبلاً استفاده شده است" });
  }

  revalidateSite();
  backTo("/admin/content", { saved: "صفحه ذخیره شد" });
}

export async function deleteCmsPage(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  const page = await db.cmsPage.findUnique({ where: { id } });
  if (page && !page.slug.startsWith("__")) {
    await db.cmsPage.delete({ where: { id } });
  }
  revalidateSite();
  backTo("/admin/content", { saved: "صفحه حذف شد" });
}

/* --------------------------------- Settings -------------------------------- */

export async function saveGeneralSettings(formData: FormData) {
  const user = await guard();
  const bool = (key: string) => formData.get(key) === "on";
  const num = (key: string, fallback: number) => {
    const parsed = Number(formData.get(key));
    return Number.isFinite(parsed) ? Math.round(parsed) : fallback;
  };

  const settings: SiteSettings = {
    brandName: getString(formData, "brandName") || "HIVA",
    tagline: getString(formData, "tagline"),
    contactEmail: getString(formData, "contactEmail"),
    contactPhone: getString(formData, "contactPhone"),
    address: getString(formData, "address"),
    instagram: getString(formData, "instagram"),
    announcement: getString(formData, "announcement"),
    announcementEnabled: bool("announcementEnabled"),
    freeShippingThresholdToman: num("freeShippingThresholdToman", 2500000),
    shippingFlatRateToman: num("shippingFlatRateToman", 120000),
    currency: getString(formData, "currency") || "IRT",
    seoTitle: getString(formData, "seoTitle"),
    seoDescription: getString(formData, "seoDescription"),
    footerNote: getString(formData, "footerNote"),
    wholesaleEmail: getString(formData, "wholesaleEmail"),
    manufacturingEmail: getString(formData, "manufacturingEmail"),
  };

  await saveSiteSettings(settings);
  await audit({
    actor: user,
    action: "SETTINGS_CHANGE",
    entityType: "SiteSettings",
    entityId: "__settings",
    summary: "ذخیرهٔ تنظیمات عمومی",
    after: {
      brandName: settings.brandName,
      contactEmail: settings.contactEmail,
      freeShippingThresholdToman: settings.freeShippingThresholdToman,
      shippingFlatRateToman: settings.shippingFlatRateToman,
    },
  });
  revalidateSite();
  backTo("/admin/settings", { saved: "تنظیمات ذخیره شد" });
}

/* ----------------------------------- Users --------------------------------- */

export async function createTeamMember(formData: FormData) {
  const current = await guard();
  const name = getString(formData, "name");
  const email = getString(formData, "email").toLowerCase();
  const password = getString(formData, "password");
  const role = getString(formData, "role") || "STAFF";

  if (!name || !email || password.length < 8) {
    backTo("/admin/users", { error: "نام، ایمیل و رمز عبور حداقل ۸ نویسه الزامی هستند" });
  }
  if (!["ADMIN", "STAFF"].includes(role)) backTo("/admin/users", { error: "نقش نامعتبر است" });

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) backTo("/admin/users", { error: "حسابی با این ایمیل از قبل وجود دارد" });

  const created = await db.user.create({
    data: { name, email, passwordHash: await hashPassword(password), role },
  });
  await audit({
    actor: current,
    action: "USER_ACCESS",
    entityType: "User",
    entityId: created.id,
    summary: `ایجاد عضو تیم ${name} با نقش ${role}`,
    after: { email, role },
  });
  revalidatePath("/admin/users");
  backTo("/admin/users", { saved: `${name} اضافه شد` });
}

export async function updateUserAccess(formData: FormData) {
  const current = await guard();
  const id = getString(formData, "id");
  const action = getString(formData, "action");

  if (id === current.id && action !== "keep") {
    backTo("/admin/users", { error: "دسترسی خودتان را نمی‌توانید از اینجا تغییر دهید" });
  }

  const user = await db.user.findUnique({ where: { id } });
  if (!user) backTo("/admin/users", { error: "کاربر پیدا نشد" });

  if (action === "toggle") {
    await db.user.update({ where: { id }, data: { isActive: !user.isActive } });
  } else if (action === "make-admin") {
    await db.user.update({ where: { id }, data: { role: "ADMIN" } });
  } else if (action === "make-staff") {
    await db.user.update({ where: { id }, data: { role: "STAFF" } });
  } else if (action === "make-customer") {
    await db.user.update({ where: { id }, data: { role: "CUSTOMER" } });
  }

  const after = await db.user.findUnique({ where: { id }, select: { role: true, isActive: true } });
  await audit({
    actor: current,
    action: "USER_ACCESS",
    entityType: "User",
    entityId: id,
    summary: `تغییر دسترسی ${user.email} (${action})`,
    before: { role: user.role, isActive: user.isActive },
    after,
  });

  revalidatePath("/admin/users");
  backTo("/admin/users", { saved: "دسترسی به‌روزرسانی شد" });
}
