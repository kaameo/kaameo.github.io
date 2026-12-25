import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { getAllDigests } from "@/lib/digests";
import { formatDot } from "@/lib/date";
import { buildPageMetadata, digestsListJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Digest",
  ogTitle: `Digest | ${site.title}`,
  description: `개발자 ${site.author}(${site.title})가 선별한 외부 기술 아티클 요약, 개인 관점, 오디오 브리핑 모음.`,
  path: "/digests/",
  rssPath: "/digests/rss.xml",
});

export default function DigestsPage() {
  const digests = getAllDigests();

  return (
    <>
      <JsonLd data={digestsListJsonLd(digests)} />
      <h1 className="page-title">Digest</h1>
      <p className="digest-intro">골라 읽고, 요약하고, 생각을 덧붙입니다.</p>

      {digests.length === 0 ? (
        <p className="digest-empty">아직 공개된 Digest가 없습니다.</p>
      ) : (
        <ul className="digest-list">
          {digests.map((digest) => (
            <li key={digest.slug} className="digest-item">
              <Link href={`/digests/${digest.slug}/`} className="digest-link">
                <div className="digest-item-meta">
                  <time dateTime={digest.date}>{formatDot(digest.date)}</time>
                  {digest.audio && <span className="digest-badge">Audio</span>}
                </div>
                <h2 className="digest-item-title">{digest.title}</h2>
                {digest.summary && <p className="digest-item-summary">{digest.summary}</p>}
              </Link>
              {digest.tags.length > 0 && (
                <ul aria-label="태그" className="tags">
                  {digest.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
