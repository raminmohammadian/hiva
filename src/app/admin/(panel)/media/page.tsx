import Image from "next/image";
import { Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { deleteAsset, updateAsset } from "@/server/actions/admin-content";
import { AdminPageHeader, Flash, Section } from "@/components/admin/ui";
import { MediaUploader } from "@/components/admin/media-uploader";
import { countAssetUsage } from "@/lib/media";
import { formatDate } from "@/lib/utils";

type SearchParams = Promise<{ saved?: string; error?: string }>;

export default async function AdminMediaPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const assets = await db.asset.findMany({ orderBy: { createdAt: "desc" } });
  const folders = Array.from(new Set(assets.map((asset) => asset.folder)));

  const usageEntries = await Promise.all(
    assets.slice(0, 80).map(async (asset) => ({ id: asset.id, count: await countAssetUsage(asset.url) })),
  );
  const usage = new Map(usageEntries.map((entry) => [entry.id, entry.count]));

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="فروشگاه"
        title="کتابخانهٔ رسانه"
        description={`${assets.length} تصویر در ${folders.length || 0} پوشه. استفاده‌شده در بنرها، محصولات، بخش‌ها و صفحه‌ها.`}
      />
      <Flash saved={params.saved} error={params.error} />

      <Section title="بارگذاری تصویر" description="تصاویر به WebP تبدیل و به‌صورت محلی ذخیره می‌شوند.">
        <MediaUploader />
      </Section>

      <Section title="کتابخانه" description="متن جایگزین را ویرایش کنید یا تصویر را بین پوشه‌ها جابه‌جا کنید.">
        {assets.length === 0 ? (
          <p className="py-6 text-center text-[0.8rem] text-[#8a8b84]">کتابخانه خالی است.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {assets.map((asset) => (
              <li key={asset.id} className="rounded border border-[#eee9df]">
                <div className="relative aspect-[4/3] overflow-hidden bg-[#f4f1e9]">
                  <Image src={asset.url} alt={asset.alt} fill sizes="(min-width: 1280px) 280px, 45vw" className="object-cover" />
                </div>
                <div className="space-y-2 p-3">
                  <div className="flex items-center justify-between gap-2 text-[0.66rem] text-[#8a8b84]">
                    <span className="truncate" dir="ltr">{asset.originalName}</span>
                    <span dir="ltr">{asset.width && asset.height ? `${asset.width}×${asset.height}` : "—"}</span>
                  </div>
                  <form action={updateAsset} className="space-y-2">
                    <input type="hidden" name="id" value={asset.id} />
                    <input name="alt" defaultValue={asset.alt} placeholder="متن جایگزین" className="admin-input text-[0.75rem]" />
                    <div className="flex gap-2">
                      <input name="folder" defaultValue={asset.folder} className="admin-input text-[0.75rem]" dir="ltr" />
                      <button type="submit" className="admin-btn admin-btn-ghost shrink-0">
                        ذخیره
                      </button>
                    </div>
                  </form>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[0.64rem] text-[#9a9b94]">
                      {usage.get(asset.id) ? `${usage.get(asset.id)} بار استفاده` : "بدون استفاده"} · {formatDate(asset.createdAt)}
                    </span>
                    <form action={deleteAsset}>
                      <input type="hidden" name="id" value={asset.id} />
                      <button type="submit" className="admin-btn admin-btn-danger px-2" aria-label="حذف تصویر">
                        <Trash2 className="size-3" />
                      </button>
                    </form>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
