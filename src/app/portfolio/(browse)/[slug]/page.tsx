import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CaseArticle from "@/components/CaseArticle";
import JsonLd from "@/components/JsonLd";
import { caseFullTitle, getAllCases, getCase } from "@/lib/portfolio";
import { absoluteUrl, buildPageMetadata, caseJsonLd } from "@/lib/seo";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getAllCases().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const item = getCase((await params).slug);
  if (!item) return {};
  const primaryImage = item.images[0];
  const fullTitle = caseFullTitle(item);
  return buildPageMetadata({
    title: item.title,
    ogTitle: fullTitle,
    description: item.metaDescription,
    path: `/portfolio/${item.slug}/`,
    markdownPath: `/portfolio/${item.slug}/index.md`,
    keywords: [item.project.title, ...item.tags],
    type: "article",
    modifiedTime: item.updated,
    tags: item.tags,
    image: primaryImage ? { url: absoluteUrl(primaryImage), alt: fullTitle } : undefined,
  });
}

// Case 상세. 다른 Case로는 Portfolio 사이드바((browse)/layout.tsx)에서 바로 간다.
export default async function CasePage({ params }: { params: Promise<Params> }) {
  const item = getCase((await params).slug);
  if (!item) notFound();

  return (
    <>
      <JsonLd data={caseJsonLd(item)} />
      <CaseArticle item={item} />
    </>
  );
}
