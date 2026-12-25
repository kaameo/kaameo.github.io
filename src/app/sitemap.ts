import type { MetadataRoute } from "next";
import { getAllBooks } from "@/lib/books";
import { getAllDigests } from "@/lib/digests";
import { getAllCases } from "@/lib/portfolio";
import { getAllPosts } from "@/lib/posts";
import { site } from "@/lib/site";

export const dynamic = "force-static";

// 프로젝트 기간("2025. 06 - 2026. 07", "2026. 10 - now")에서 결정적인 lastmod(YYYY-MM-DD)를 구한다.
function periodToLastMod(period: string, fallback: string): string {
  const end = period.split("-").pop()?.trim() ?? "";
  if (!end || /now/i.test(end)) return fallback;
  const match = end.match(/(\d{4})\.\s*(\d{2})/);
  return match ? `${match[1]}-${match[2]}-01` : fallback;
}

function maxDate(dates: (string | undefined)[]): string | undefined {
  return dates.filter((d): d is string => Boolean(d)).sort().at(-1);
}

// 구글·네이버·빙 모두에서 파싱 오류를 피하기 위해 표준 sitemaps.org 0.9 태그만 출력한다(xmlns:image 제외).
export default function sitemap(): MetadataRoute.Sitemap {
  const allPosts = getAllPosts();
  const allDigests = getAllDigests();
  const allCases = getAllCases();
  const allBooks = getAllBooks();

  const latestPostDate = maxDate(allPosts.map((p) => p.updated ?? p.date));
  const latestDigestDate = maxDate(allDigests.map((d) => d.date));
  const latestBookDate = maxDate(allBooks.map((b) => b.date));
  const latestSiteDate = maxDate([latestPostDate, latestDigestDate, latestBookDate]) ?? "2026-11-25";

  const pages: MetadataRoute.Sitemap = [
    {
      url: `${site.url}/`,
      lastModified: latestSiteDate,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${site.url}/posts/`,
      lastModified: latestPostDate ?? latestSiteDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${site.url}/digests/`,
      lastModified: latestDigestDate ?? latestSiteDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${site.url}/portfolio/`,
      lastModified: latestSiteDate,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${site.url}/resume/`,
      lastModified: latestSiteDate,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${site.url}/books/`,
      lastModified: latestBookDate ?? latestSiteDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const posts: MetadataRoute.Sitemap = allPosts.map((p) => ({
    url: `${site.url}/posts/${p.slug}/`,
    lastModified: p.updated ?? p.date,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const portfolio: MetadataRoute.Sitemap = allCases.map((c) => ({
    url: `${site.url}/portfolio/${c.slug}/`,
    lastModified: c.updated ?? periodToLastMod(c.project.period, latestSiteDate),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const digests: MetadataRoute.Sitemap = allDigests.map((d) => ({
    url: `${site.url}/digests/${d.slug}/`,
    lastModified: d.date,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const books: MetadataRoute.Sitemap = allBooks.map((b) => ({
    url: `${site.url}/books/${b.slug}/`,
    lastModified: b.date,
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  return [...pages, ...posts, ...digests, ...portfolio, ...books];
}
