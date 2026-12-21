import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { site } from "@/lib/site";
import { getAllPosts } from "@/lib/posts";
import { getAllBooks } from "@/lib/books";
import { formatDot } from "@/lib/date";
import { buildPageMetadata, homeJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: { absolute: site.defaultTitle },
  description: site.description,
  path: "/",
  markdownPath: "/llms-full.txt",
});

// public/profile.jpg를 넣으면 사진이 보이고, 없으면 자리 표시가 나온다.
const hasProfilePhoto = fs.existsSync(path.join(process.cwd(), "public", "profile.jpg"));

export default function HomePage() {
  const recent = getAllPosts().slice(0, 3);
  // 겹쳐 쌓을 때 최신 책이 맨 앞(오른쪽)에 오도록 뒤집는다.
  const covers = getAllBooks().slice(0, 3).reverse();

  return (
    <div className="home">
      <JsonLd data={homeJsonLd()} />
      <section className="hero">
        <div className="hero-text">
          <h1>{site.hero.greeting}</h1>
          <p>{site.hero.intro}</p>
          <div className="hero-links">
            <Link href="/resume/">Resume →</Link>
            <a href={site.github} rel="me">
              GitHub ↗
            </a>
          </div>
        </div>
        <div className="profile">
          {hasProfilePhoto ? (
            <img src="/profile.jpg" alt={`${site.author} 프로필 사진`} width={600} height={600} />
          ) : (
            <span>[사진]</span>
          )}
        </div>
      </section>

      <div className="home-recent">
        <section aria-labelledby="recent-posts">
          <div className="section-head">
            <h2 id="recent-posts">최근 글</h2>
            <Link href="/posts/">전체 보기 →</Link>
          </div>
          {recent.map((post) => (
            <Link key={post.slug} href={`/posts/${post.slug}/`} className="compact-item">
              <time dateTime={post.date}>{formatDot(post.date)}</time>
              <span>{post.title}</span>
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
