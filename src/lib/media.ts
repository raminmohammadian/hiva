import "server-only";
import { randomUUID } from "crypto";
import sharp from "sharp";
import { db } from "@/lib/db";
import { getMediaDriver, LOCAL_UPLOAD_DIR } from "@/lib/storage";

const MAX_BYTES = 8 * 1024 * 1024;
const MAX_DIMENSION = 12000;
const MAX_PIXELS = 40_000_000;
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "avif"]);

export const UPLOAD_DIR = LOCAL_UPLOAD_DIR;

export type UploadResult =
  | { ok: true; asset: { id: string; url: string; alt: string; width: number | null; height: number | null } }
  | { ok: false; error: string };

/**
 * Validates an uploaded image by decoding it (never trusting the browser MIME
 * type or filename), normalises it to WebP, writes it under a random UUID name
 * into the local media directory and records it in the library.
 */
export async function saveImageUpload(
  file: File,
  options: { folder?: string; alt?: string } = {},
): Promise<UploadResult> {
  if (!file || typeof file === "string" || file.size === 0) {
    return { ok: false, error: "فایلی دریافت نشد." };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, error: "فایل بیش از حد بزرگ است. حداکثر حجم ۸ مگابایت است." };
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  let metadata: sharp.Metadata;
  try {
    metadata = await sharp(buffer, { limitInputPixels: MAX_PIXELS }).metadata();
  } catch {
    return { ok: false, error: "فایل به‌عنوان تصویر خوانده نشد." };
  }

  // Format comes from the decoded bytes, not from file.type or the extension.
  if (!metadata.format || !ALLOWED_FORMATS.has(metadata.format)) {
    return { ok: false, error: "قالب پشتیبانی نمی‌شود. از JPG، PNG، WebP یا AVIF استفاده کنید." };
  }
  if (!metadata.width || !metadata.height) {
    return { ok: false, error: "فایل به‌عنوان تصویر خوانده نشد." };
  }
  if (metadata.width > MAX_DIMENSION || metadata.height > MAX_DIMENSION) {
    return { ok: false, error: "ابعاد تصویر بیش از حد بزرگ است." };
  }

  let pipeline = sharp(buffer, { failOn: "error", limitInputPixels: MAX_PIXELS }).rotate();
  if (metadata.width > 2800) {
    pipeline = pipeline.resize({ width: 2800, withoutEnlargement: true });
  }

  const filename = `${randomUUID()}.webp`;
  const driver = getMediaDriver();
  const output = await pipeline.webp({ quality: 84 }).toBuffer();
  await driver.put(filename, output);

  const finalMeta = await sharp(output).metadata();
  const url = driver.publicUrl(filename);
  const folder = (options.folder ?? "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 60) || "general";

  const asset = await db.asset.create({
    data: {
      filename,
      originalName: file.name.replace(/[\\/\r\n]/g, "_").slice(0, 180),
      url,
      mimeType: "image/webp",
      size: output.byteLength,
      width: finalMeta.width ?? null,
      height: finalMeta.height ?? null,
      alt: options.alt?.slice(0, 200) ?? "",
      folder,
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
