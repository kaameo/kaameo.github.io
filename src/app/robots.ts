import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

// 검색 엔진과 주요 AI 검색·인용 크롤러를 명시적으로 허용하고, 요약과 중복되는 인쇄 페이지(/portfolio/print/)만 제외한다.
const AI_CRAWLERS = [
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: "/portfolio/print/",
      },
      {
        userAgent: AI_CRAWLERS,
        allow: "/",
        disallow: "/portfolio/print/",
      },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
