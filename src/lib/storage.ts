import { mkdir, writeFile } from "fs/promises";
import path from "path";

/**
 * Media storage abstraction.
 *
 * Local development resolves to `public/media/uploads`. Production deployments
 * whose filesystem is ephemeral should set MEDIA_DRIVER=s3 and implement an
 * S3-compatible driver here, or mount persistent storage at the local path.
 * URLs stored in the database are driver-independent (`/media/uploads/<uuid>.webp`),
 * so records and existing images keep working when a driver changes.
 */
export type MediaDriver = {
  put(filename: string, data: Buffer): Promise<void>;
  publicUrl(filename: string): string;
};

export const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "public", "media", "uploads");

const localDriver: MediaDriver = {
  async put(filename, data) {
    await mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
    await writeFile(path.join(LOCAL_UPLOAD_DIR, filename), data);
  },
  publicUrl(filename) {
    return `/media/uploads/${filename}`;
  },
};

export function getMediaDriver(): MediaDriver {
  const driver = process.env.MEDIA_DRIVER ?? "local";
  if (driver !== "local") {
    // Fail loudly instead of silently writing to a container filesystem that
    // will be discarded on the next deploy.
    throw new Error(
      `Unsupported MEDIA_DRIVER "${driver}". Implement the driver in src/lib/storage.ts or use "local" with persistent storage.`,
    );
  }
  return localDriver;
}
