import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { site } from "@/lib/site";
import { getCase } from "@/lib/portfolio";
import { getAllPosts } from "@/lib/posts";
import { getAllDigests } from "@/lib/digests";
import { getAllBooks } from "@/lib/books";
import { formatDot } from "@/lib/date";
import { buildPageMetadata, homeJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: { absolute: site.defaultTitle },
  description: site.description,
  path: "/",
  markdownPath: "/llms-full.txt",
});

type BuildingItem = {
  name: string;
  stack: string;
  desc: string;
  href: string;
  external?: boolean;
};

function caseHref(slug: string): string {
  if (!getCase(slug)) throw new Error(`src/app/page.tsx: Portfolio 사례 "${slug}"가 없습니다.`);
  return `/portfolio/${slug}/`;
}

export default function HomePage() {
  const building: BuildingItem[] = [
    {
      name: "hantolly",
      stack: "Kotlin · Spring Boot 4 · jOOQ · PostgreSQL",
      desc: "AI 서비스용 사용량 계측, USD 원가 마진 분석, 복식부기 크레딧 원장",
      href: "https://github.com/kaameo-lab/hantolly",
      external: true,
    },
    {
      name: "Sidecar",
      stack: "TypeScript · Claude Code Mods",
      desc: "AI 에이전트 질문 버튼 응답과 병렬 세션 작업 요약 플러그인",
      href: caseHref("sidecar-multi-session"),
    },
  ];

  const recent = [
    ...getAllPosts().map((post) => ({
      kind: "post" as const,
      slug: post.slug,
      date: post.date,
      title: post.title,
      href: `/posts/${post.slug}/`,
    })),
    ...getAllDigests().map((digest) => ({
      kind: "digest" as const,
      slug: digest.slug,
      date: digest.date,
      title: digest.title,
      href: `/digests/${digest.slug}/`,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
  // 겹쳐 쌓을 때 최신 책이 맨 앞(오른쪽)에 오도록 뒤집는다.
  const covers = getAllBooks().slice(0, 3).reverse();

  return (
    <div className="home">
      <JsonLd data={homeJsonLd()} />
      <section className="hero">
        <div className="hero-main">
          <h1>{site.hero.greeting}</h1>
          <p className="hero-intro">{site.hero.intro}</p>
          <div className="hero-links">
            <Link href="/resume/">Resume →</Link>
            <Link href="/portfolio/">Portfolio →</Link>
            <a href={site.github} rel="me">
              GitHub ↗
            </a>
          </div>
        </div>
        <dl className="hero-meta" aria-label="핵심 요약">
          <div>
            <dt>Focus</dt>
            <dd>Data Integrity · AI Verification</dd>
          </div>
          <div>
            <dt>Stack</dt>
            <dd>Java/Kotlin · TS · Go · K8s</dd>
          </div>
          <div>
            <dt>Now</dt>
            <dd>Building hantolly</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="building-projects">
        <div className="section-head">
          <h2 id="building-projects">만드는 것들</h2>
          <a href="https://github.com/kaameo-lab" target="_blank" rel="noopener noreferrer">
            kaameo-lab ↗
          </a>
        </div>
        {building.map((item) =>
          item.external ? (
            <a
              key={item.name}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="building-item"
            >
              <span className="building-name">{item.name} ↗</span>
              <span className="building-body">
                <span className="building-desc">{item.desc}</span>
                <span className="building-stack">{item.stack}</span>
              </span>
            </a>
          ) : (
            <Link key={item.name} href={item.href} className="building-item">
              <span className="building-name">{item.name}</span>
              <span className="building-body">
                <span className="building-desc">{item.desc}</span>
                <span className="building-stack">{item.stack}</span>
              </span>
            </Link>
          ),
        )}
      </section>

      <div className="home-recent">
        <section aria-labelledby="recent-posts">
          <div className="section-head">
            <h2 id="recent-posts">최근 글</h2>
            <span className="section-links">
              <Link href="/posts/">Post →</Link>
              <Link href="/digests/">Digest →</Link>
            </span>
          </div>
          {recent.map((item) => (
            <Link key={`${item.kind}-${item.slug}`} href={item.href} className="compact-item">
              <time dateTime={item.date}>{formatDot(item.date)}</time>
              <span className="compact-item-title">
                <span>{item.title}</span>
                {item.kind === "digest" && <span className="digest-badge">Digest</span>}
              </span>
            </Link>
          ))}
        </section>

        <section aria-label="Books" className="home-books-section">
          <Link href="/books/" className="home-books">
            <span className="cover-stack" aria-hidden="true">
              {covers.map((book) => (
                <img key={book.slug} src={book.cover} alt="" />
              ))}
            </span>
            <span className="home-books-label">Books →</span>
          </Link>
        </section>
      </div>
    </div>
  );
}
