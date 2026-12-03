import "server-only";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";
import { db } from "@/lib/db";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

export const UPLOAD_DIR = path.join(process.cwd(), "public", "media", "uploads");

export type UploadResult =
  | { ok: true; asset: { id: string; url: string; alt: string; width: number | null; height: number | null } }
  | { ok: false; error: string };

/**
 * Validates an uploaded image, normalises it to a web-friendly JPEG/WebP,
 * writes it into the local media directory and records it in the library.
 */
export async function saveImageUpload(
  file: File,
  options: { folder?: string; alt?: string } = {},
): Promise<UploadResult> {
  if (!file || typeof file === "string" || file.size === 0) {
    return { ok: false, error: "فایلی دریافت نشد." };
  }
  if (!ALLOWED.has(file.type)) {
    return { ok: false, error: "قالب پشتیبانی نمی‌شود. از JPG، PNG، WebP یا AVIF استفاده کنید." };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, error: "فایل بیش از حد بزرگ است. حداکثر حجم ۸ مگابایت است." };
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  let pipeline = sharp(buffer, { failOn: "none" }).rotate();
  const metadata = await pipeline.metadata();
  if (!metadata.width || !metadata.height) {
    return { ok: false, error: "فایل به‌عنوان تصویر خوانده نشد." };
  }

  // Downscale oversized photography, keep quality high.
  if (metadata.width > 2800) {
    pipeline = pipeline.resize({ width: 2800, withoutEnlargement: true });
  }

  const filename = `${randomUUID()}.webp`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  const output = await pipeline.webp({ quality: 84 }).toBuffer();
  await writeFile(path.join(UPLOAD_DIR, filename), output);

  const finalMeta = await sharp(output).metadata();
  const url = `/media/uploads/${filename}`;

  const asset = await db.asset.create({
    data: {
      filename,
      originalName: file.name.slice(0, 180),
      url,
      mimeType: "image/webp",
      size: output.byteLength,
      width: finalMeta.width ?? null,
      height: finalMeta.height ?? null,
      alt: options.alt?.slice(0, 200) ?? "",
      folder: options.folder?.slice(0, 60) || "general",
    },
  });

  return {
    ok: true,
    asset: { id: asset.id, url: asset.url, alt: asset.alt, width: asset.width, height: asset.height },
  };
}

/** Counts references to an asset URL across managed content. */
export async function countAssetUsage(url: string) {
  const [products, banners, sections, pages] = await Promise.all([
    db.productImage.count({ where: { url } }),
    db.banner.count({ where: { OR: [{ imageUrl: url }, { mobileImageUrl: url }] } }),
    db.homeSection.count({ where: { OR: [{ imageUrl: url }, { mobileImageUrl: url }] } }),
    db.cmsPage.count({ where: { heroImageUrl: url } }),
  ]);
  return products + banners + sections + pages;
}
