import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import PortfolioSummary from "@/components/PortfolioSummary";
import { projects } from "@/data/projects";
import { portfolioTitle } from "@/lib/portfolio";
import { buildPageMetadata, portfolioIndexJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: { absolute: portfolioTitle },
  description: `백엔드 엔지니어 ${site.author} 포트폴리오 — ${projects.map((p) => p.title).join(", ")} 프로젝트의 설계, 장애 복구, 성능·비용 최적화 사례.`,
  path: "/portfolio/",
  markdownPath: "/portfolio.md",
});

// Portfolio 요약. Case 링크는 각 Case 상세 페이지로 간다. 사례 전문을 한 PDF로 받으려면 /portfolio/print/를 인쇄한다(사이드바 아래 링크).
export default function PortfolioPage() {
  return (
    <div className="print-doc">
      <JsonLd data={portfolioIndexJsonLd()} />
      <PortfolioSummary caseHref={(slug) => `/portfolio/${slug}/`} />
    </div>
  );
}
