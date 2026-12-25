import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Audio from "@/components/Audio";
import Comments from "@/components/Comments";
import JsonLd from "@/components/JsonLd";
import { formatDot, formatLong } from "@/lib/date";
import { getAllDigests, getDigest, getDigestSlugs } from "@/lib/digests";
import { loadDigestBody } from "@/lib/mdx";
import { buildPageMetadata, digestJsonLd } from "@/lib/seo";

type Params = { slug: string };

export const dynamicParams = false;

// output: export는 경로가 하나도 없으면 빌드를 멈춘다.
// 공개된 Digest가 없을 때는 자리 표시용 경로 하나를 404로 내보낸다.
export function generateStaticParams(): Params[] {
  const slugs = getDigestSlugs();
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const digest = getDigest((await params).slug);
  if (!digest) return {};
  return buildPageMetadata({
    title: digest.title,
    ogTitle: `${digest.title} | Digest`,
    description: digest.summary || digest.title,
    path: `/digests/${digest.slug}/`,
    markdownPath: `/digests/${digest.slug}/index.md`,
    rssPath: "/digests/rss.xml",
    keywords: digest.tags,
    type: "article",
    publishedTime: digest.date,
    tags: digest.tags,
  });
}

export default async function DigestPage({ params }: { params: Promise<Params> }) {
  const digest = getDigest((await params).slug);
  if (!digest) notFound();

  const Body = await loadDigestBody(digest.slug);
  const others = getAllDigests()
    .filter((d) => d.slug !== digest.slug)
    .slice(0, 3);

  return (
    <>
      <JsonLd data={digestJsonLd(digest)} />
      <article>
        <header className="post-header">
          <h1>{digest.title}</h1>
          <div className="post-meta">
            <time dateTime={digest.date}>{formatLong(digest.date)}</time>
            <span aria-hidden="true">·</span>
            <span>{digest.readingMinutes}분 분량</span>
            {digest.audio && (
              <>
                <span aria-hidden="true">·</span>
                <span className="digest-badge">Audio</span>
              </>
            )}
            {digest.draft && (
              <>
                <span aria-hidden="true">·</span>
                <span>초안(개발 서버에서만 보임)</span>
              </>
            )}
          </div>
          {digest.tags.length > 0 && (
            <ul aria-label="태그" className="tags">
              {digest.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          )}
        </header>

        {digest.sources.length > 0 && (
          <aside aria-label="원문 출처" className="digest-sources">
            <div className="digest-sources-head">
              <span className="digest-badge">Sources</span>
            </div>
            <ul>
              {digest.sources.map((src) => (
                <li key={src.url}>
                  <a href={src.url} target="_blank" rel="noopener noreferrer">
                    {src.title} ↗
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}

        {digest.audio && (
          <Audio
            src={digest.audio}
            title={digest.audioTitle ?? "NotebookLM 오디오 브리핑"}
            caption="AI로 생성된 대화형 오디오 요약입니다."
            href={`/digests/${digest.slug}/`}
          />
        )}

        <div className="prose">
          <Body />
        </div>
      </article>

      <div className="post-after">
        <section aria-labelledby="comments-title">
          <div className="section-head">
            <h2 id="comments-title">댓글</h2>
          </div>
          <div className="comments">
            <Comments />
          </div>
        </section>

        {others.length > 0 && (
          <section aria-labelledby="more-title">
            <div className="section-head">
              <h2 id="more-title">다른 Digest</h2>
            </div>
            {others.map((d) => (
              <Link key={d.slug} href={`/digests/${d.slug}/`} className="compact-item">
                <time dateTime={d.date}>{formatDot(d.date)}</time>
                <span>{d.title}</span>
              </Link>
            ))}
          </section>
        )}
      </div>
    </>
  );
}
