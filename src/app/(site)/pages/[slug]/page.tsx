import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/site/page-header";
import { EditorialContent } from "@/components/site/editorial-content";

type Params = Promise<{ slug: string }>;

async function getPage(slug: string) {
  if (slug.startsWith("__")) return null;
  return db.cmsPage.findFirst({ where: { slug, status: "PUBLISHED" } });
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return { title: "صفحه پیدا نشد" };
  return {
    title: page.seoTitle ?? page.title,
    description: page.seoDescription ?? page.subtitle ?? undefined,
  };
}

export default async function CmsPageView({ params }: { params: Params }) {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) notFound();

  return (
    <>
      <PageHeader eyebrow="هیوا" title={page.title} description={page.subtitle ?? undefined} />
      <section className="container-hiva py-12 lg:py-16">
        <div className="mx-auto max-w-2xl">
          <EditorialContent content={page.content} />
        </div>
      </section>
    </>
  );
}
