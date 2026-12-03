import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { AdminPageHeader, Flash, ViewLink } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/product-form";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ error?: string; saved?: string }>;

export default async function EditProductPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const { id } = await params;
  const query = await searchParams;

  const [product, categories, collections, assets] = await Promise.all([
    db.product.findUnique({
      where: { id },
      include: { images: { orderBy: { sortOrder: "asc" } }, variants: { orderBy: { size: "asc" } } },
    }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    db.collection.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    db.asset.findMany({ orderBy: { createdAt: "desc" }, take: 100, select: { id: true, url: true, alt: true, folder: true } }),
  ]);

  if (!product) notFound();

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="کاتالوگ"
        title={product.name}
        description={`${product.variants.length} گونه · آخرین به‌روزرسانی`}
        actions={product.status === "ACTIVE" ? <ViewLink href={`/product/${product.slug}`}>مشاهده در سایت</ViewLink> : null}
      />
      <Flash error={query.error} saved={query.saved} />
      <ProductForm product={product} categories={categories} collections={collections} assets={assets} />
    </div>
  );
}
